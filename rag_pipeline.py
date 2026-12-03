import os
import re
from dotenv import load_dotenv

# Load environment variables from .env file automatically
load_dotenv()
from langchain_neo4j import Neo4jGraph, GraphCypherQAChain
from langchain_core.messages import HumanMessage
import base64
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_postgres.vectorstores import PGVector
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser


# Retrieve connection string from environment
CONNECTION_STRING = os.getenv("CONNECTION_STRING")


def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)


def format_chat_history(chat_history: list) -> str:
    """Helper function to format incoming frontend chat history into plain text."""
    if not chat_history:
        return "No prior conversation history."

    formatted = []
    for msg in chat_history:
        role = "User" if msg.get("role") in ["user", "human"] else "Assistant"
        formatted.append(f"{role}: {msg.get('content', '')}")
    return "\n".join(formatted)


def generate_answer(query: str, chat_history: list = None):
    """Hybrid/Vector RAG engine with Conversational Memory support."""
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )
    vector_store = PGVector(
        embeddings=embeddings,
        collection_name="cv_research_papers",
        connection=CONNECTION_STRING,
        use_jsonb=True,
    )
    retriever = vector_store.as_retriever(search_kwargs={"k": 3})

    llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0)

    formatted_history = format_chat_history(chat_history)

    template = """You are an expert AI research assistant. Use the following pieces of retrieved context from academic papers and the prior conversation history to answer the question. 
If you don't know the answer based on the context, just say that you don't know. 

Conversation History:
{chat_history}

Retrieved Context:
{context}

Current Question: {question}

Answer clearly, citing specific details from the context:"""

    prompt = PromptTemplate.from_template(template)

    rag_chain = (
        {
            "context": retriever | format_docs,
            "chat_history": lambda _: formatted_history,
            "question": RunnablePassthrough(),
        }
        | prompt
        | llm
        | StrOutputParser()
    )

    return rag_chain.invoke(query)


def generate_graph_answer(query: str, chat_history: list = None) -> dict:
    print("Connecting to Neo4j database...")
    graph = Neo4jGraph(database="cad9fa6b")
    graph.refresh_schema()
    
    llm = ChatGroq(model="qwen/qwen3.6-27b", temperature=0)

    cypher_template = """Task: Generate a Cypher statement to query a Neo4j graph database.
Schema: {schema}

CRITICAL RULES — follow these EXACTLY:
1. Extract the ONE or TWO most specific keywords from the question (e.g. "stereo matching", "PSMNet", "KITTI").
2. ALWAYS start with the SIMPLEST possible single-hop pattern:
   MATCH (n)-[r]-(m)
   WHERE toLower(n.id) CONTAINS toLower("keyword") OR toLower(m.id) CONTAINS toLower("keyword")
   RETURN n.id AS source, type(r) AS relationship, m.id AS target LIMIT 25
3. Do NOT chain multiple MATCH hops. Do NOT assume specific labels exist.
4. Do NOT use MATCH (doc:Document) or MATCH (paper:Paper) patterns — use just (n) with WHERE on n.id.
5. Do NOT use RETURN * — always return n.id, type(r), m.id.

Example for "stereo matching authors":
  MATCH (n)-[r]-(m)
  WHERE toLower(n.id) CONTAINS toLower("stereo")
  RETURN n.id AS source, type(r) AS relationship, m.id AS target LIMIT 25

Question: {question}
Cypher Query:"""
    
    cypher_prompt = PromptTemplate(input_variables=["schema", "question"], template=cypher_template)

    qa_template = """You are an expert AI answering a user query based on a Graph Database.
    
    Graph Context:
    {context}
    
    Question: {question}
    
    INSTRUCTION:
    - If the Graph Context is empty ([]) or contains no relevant data, respond ONLY with:
      "No specific graph connections were found in the knowledge graph for this query. Please try rephrasing, or switch to Hybrid/CRAG mode for document-based answers."
    - Do NOT generate, hallucinate, or infer any information not present in the Graph Context.
    - If Context is populated, answer strictly and concisely using only that data.
    
    Answer clearly:"""
    
    qa_prompt = PromptTemplate(input_variables=["context", "question"], template=qa_template)

    chain = GraphCypherQAChain.from_llm(
        graph=graph,
        llm=llm,
        cypher_prompt=cypher_prompt,
        qa_prompt=qa_prompt,
        verbose=True,
        return_intermediate_steps=True,
        allow_dangerous_requests=True,
    )

    try:
        response = chain.invoke({"query": query})
        answer = response.get("result", "I couldn't process this graph query.")

        intermediate = response.get("intermediate_steps", [])
        cypher_query = next((step["query"] for step in intermediate if isinstance(step, dict) and "query" in step), None)
        context_records = next((step["context"] for step in intermediate if isinstance(step, dict) and "context" in step), [])

        graph_data = {"nodes": [], "links": []}
        nodes_dict = {}

        # Build the specific graph from the context records returned by Cypher
        if cypher_query and context_records:
            try:
                links = []
                for record in context_records:
                    if not isinstance(record, dict):
                        continue

                    # Handle the structured source/relationship/target format
                    # produced by the new simplified Cypher template
                    source = record.get("source") or record.get("source_id")
                    target = record.get("target") or record.get("target_id")
                    rel    = record.get("relationship") or record.get("type", "RELATED")

                    if source and target:
                        nodes_dict[str(source)] = {"id": str(source), "group": "Entity"}
                        nodes_dict[str(target)] = {"id": str(target), "group": "Entity"}
                        links.append({"source": str(source), "target": str(target), "type": str(rel)})
                        continue

                    # Fallback: generic dict walk for any other column shape
                    for key, val in record.items():
                        if isinstance(val, dict) and "id" in val:
                            nodes_dict[val["id"]] = {"id": val["id"], "group": key}
                        elif isinstance(val, str) and val:
                            nodes_dict[val] = {"id": val, "group": "Entity"}

                if nodes_dict and not links:
                    # If we got nodes but no links from records, do one enrichment query
                    node_ids = list(nodes_dict.keys())
                    rel_data = graph.query("""
                    MATCH (n)-[r]->(m) WHERE n.id IN $ids OR m.id IN $ids
                    RETURN n.id AS source, labels(n)[0] AS src_label,
                           m.id AS target, labels(m)[0] AS tgt_label,
                           type(r) AS relationship LIMIT 60
                    """, params={"ids": node_ids})
                    for rec in rel_data:
                        s, t = rec.get("source", "?"), rec.get("target", "?")
                        nodes_dict[s] = {"id": s, "group": rec.get("src_label", "Node")}
                        nodes_dict[t] = {"id": t, "group": rec.get("tgt_label", "Node")}
                        links.append({"source": s, "target": t, "type": rec.get("relationship", "")})

                if nodes_dict:
                    graph_data = {"nodes": list(nodes_dict.values()), "links": links}

            except Exception as viz_err:
                print(f"Viz error: {viz_err}")

        # If no specific nodes were found, load the default visualization graph so the UI doesn't break
        if not nodes_dict:
            graph_data = get_graph_visualization_data()

        return {"answer": answer, "graphData": graph_data}
        
    except Exception as e:
        return {"answer": f"Error querying graph: {str(e)}", "graphData": get_graph_visualization_data()}

def get_graph_visualization_data():
    graph = Neo4jGraph(database="cad9fa6b")
    query = """
    MATCH (n)-[r]->(m)
    RETURN n.id AS source_id, labels(n)[0] AS source_label, 
           m.id AS target_id, labels(m)[0] AS target_label, 
           type(r) AS relationship
    LIMIT 50
    """
    try:
        data = graph.query(query)
        nodes_dict = {}
        links = []

        for record in data:
            s_id = record["source_id"] or "Unknown"
            t_id = record["target_id"] or "Unknown"

            nodes_dict[s_id] = {"id": s_id, "group": record["source_label"]}
            nodes_dict[t_id] = {"id": t_id, "group": record["target_label"]}

            links.append(
                {"source": s_id, "target": t_id, "type": record["relationship"]}
            )

        return {"nodes": list(nodes_dict.values()), "links": links}
    except Exception as e:
        return {"nodes": [], "links": [], "error": str(e)}


def route_query(query: str, chat_history: list = None, has_image: bool = False) -> str:
    """An LLM-based router that classifies the query considering chat history and image presence."""
    if has_image:
        return "multimodal"

    llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0)
    formatted_history = format_chat_history(chat_history)

    template = """You are an expert AI routing agent for a research database. 
Route the user's query to one of these three databases:

1. 'graph': If the question specifically asks about relationships, connections, multi-hop paths, or networks between entities (e.g., authors, papers, datasets).
2. 'crag': If the question asks for verified facts, document summaries, or general information that requires highly accurate, fact-checked document retrieval.
3. 'vector': For general semantic search, definitions, or standard concepts.

Prior Conversation Context:
{chat_history}

User Query: {query}

Return EXACTLY AND ONLY ONE WORD: "graph", "crag", or "vector". Do not include any other text.
"""

    prompt = PromptTemplate.from_template(template)
    routing_chain = prompt | llm | StrOutputParser()

    raw_decision = routing_chain.invoke({"query": query, "chat_history": formatted_history})
    # Strip Qwen <think>...</think> reasoning blocks before parsing the route word
    clean_decision = re.sub(r'<think>.*?</think>', '', raw_decision, flags=re.DOTALL).strip().lower()

    # Prefer startswith for exact match, fall back to substring search
    if clean_decision.startswith("graph") or ("graph" in clean_decision and "crag" not in clean_decision):
        return "graph"
    elif clean_decision.startswith("crag") or "crag" in clean_decision:
        return "crag"
    elif clean_decision.startswith("vector") or "vector" in clean_decision:
        return "vector"
    return "vector"


def generate_agentic_answer(query: str, chat_history: list = None, base64_image: str = None) -> dict:
    """Evaluates the query and chat history, then dynamically routes to the appropriate RAG engine."""
    print(f"Agentic Engine evaluating query: '{query}' (Image attached: {bool(base64_image)})")
    
    # Pass the image flag to the router
    route = route_query(query, chat_history=chat_history, has_image=bool(base64_image))

    if route == "multimodal":
        print("-> Agent Decision: MULTI-MODAL VISION RAG")
        result = generate_multimodal_answer(query, base64_image, chat_history)
        return {"answer": result.get("answer", ""), "route": "multimodal", "graphData": None}
        
    elif route == "graph":
        print("-> Agent Decision: GRAPH RAG")
        result = generate_graph_answer(query, chat_history=chat_history)
        return {"answer": result.get("answer", ""), "route": "graph", "graphData": result.get("graphData")}
        
    elif route == "crag":
        print("-> Agent Decision: CORRECTIVE RAG (CRAG)")
        result = generate_corrective_answer(query, chat_history=chat_history)
        return {"answer": result.get("answer", ""), "route": "crag", "graphData": None}
        
    else:
        print("-> Agent Decision: HYBRID VECTOR RAG")
        answer = generate_answer(query, chat_history=chat_history)
        return {"answer": answer, "route": "vector", "graphData": None}


def generate_corrective_answer(query: str, chat_history: list = None) -> dict:
    """
    Corrective RAG (CRAG) Engine: Retrieves documents, grades their relevance, 
    filters noise, and generates an accurate response with self-correction metadata.
    """
    print(f"Corrective RAG Engine evaluating query: '{query}'")
    
    # 1. Retrieve initial documents from Postgres vector store
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    vector_store = PGVector(
        embeddings=embeddings,
        collection_name="cv_research_papers",
        connection=CONNECTION_STRING,
        use_jsonb=True,
    )
    retriever = vector_store.as_retriever(search_kwargs={"k": 4})
    retrieved_docs = retriever.invoke(query)
    
    llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0)
    
    # 2. Grade Document Relevance (The "Corrective" Layer)
    scored_docs = []
    relevant_count = 0
    
    for doc in retrieved_docs:
        grading_template = """You are a strict relevance grader assessing whether a retrieved document snippet is relevant to answering a user query.
        
        User Query: {query}
        Document Snippet: {snippet}
        
        Answer ONLY with the word "yes" if it contains helpful context, or "no" if it is irrelevant or noise. No punctuation or extra text."""
        
        grading_prompt = PromptTemplate.from_template(grading_template)
        grader_chain = grading_prompt | llm | StrOutputParser()
        
        grade = grader_chain.invoke({"query": query, "snippet": doc.page_content}).strip().lower()
        
        if "yes" in grade:
            scored_docs.append(doc)
            relevant_count += 1

    # 3. Decision Logic & Fallback handling
    correction_status = "Verified & Cleaned (High Confidence)"
    
    if relevant_count == 0:
        # Fallback action if all retrieved documents fail the relevance test
        correction_status = "Fallback Triggered: Low relevance detected, relying on general model knowledge"
        context_to_use = "No direct internal document fragments passed the relevance threshold."
    else:
        context_to_use = format_docs(scored_docs)

    # 4. Generate Final Graded Answer
    formatted_history = format_chat_history(chat_history)
    
    answer_template = """You are an expert AI research assistant equipped with a Corrective RAG verification layer. 
    Review the conversation history, the verified clean context, and answer the user's question accurately.
    
    Status Note for your awareness: {correction_status}
    
    Conversation History:
    {chat_history}
    
    Verified Context:
    {context}
    
    Question: {question}
    
    Answer clearly and professionally:"""
    
    answer_prompt = PromptTemplate.from_template(answer_template)
    
    # FIX: We now explicitly map 'correction_status' into the LCEL chain
    rag_chain = (
        {
            "context": lambda _: context_to_use,
            "chat_history": lambda _: formatted_history,
            "correction_status": lambda _: correction_status,
            "question": RunnablePassthrough(),
        }
        | answer_prompt
        | llm
        | StrOutputParser()
    )
    
    final_answer = rag_chain.invoke(query)
    
    # Return formatted structure matching your frontend/backend pattern
    return {
        "answer": f"🛡️ **[CRAG Status: {correction_status}]**\n\n{final_answer}",
        "route": "crag",
        "graphData": None
    }


def generate_multimodal_answer(query: str, base64_image: str, chat_history: list = None) -> dict:
    """
    Multi-Modal RAG Engine: Accepts a text query and a base64 encoded image, 
    retrieves relevant text context, and processes both modalities using a Vision LLM.
    """
    print(f"Multi-Modal Engine evaluating query: '{query}' with an image attached.")
    
    # 1. Retrieve text context (Standard Vector RAG step)
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    vector_store = PGVector(
        embeddings=embeddings,
        collection_name="cv_research_papers",
        connection=CONNECTION_STRING,
        use_jsonb=True,
    )
    retriever = vector_store.as_retriever(search_kwargs={"k": 3})
    retrieved_docs = retriever.invoke(query)
    context_text = format_docs(retrieved_docs)
    
    # 2. Format Chat History
    formatted_history = format_chat_history(chat_history)
    
    # 3. Initialize Groq's Vision Model
    vision_llm = ChatGroq(model="qwen/qwen3.6-27b", temperature=0)
    
    # 4. Construct the Multi-Modal Prompt
    system_instructions = f"""You are an expert AI research assistant with advanced computer vision capabilities.
    You have been provided with an image, the user's current question, prior conversation history, and relevant text context retrieved from a database.
    
    Conversation History:
    {formatted_history}
    
    Retrieved Context:
    {context_text}
    
    Analyze the image and use the provided context to answer the question clearly and accurately."""

    # LangChain requires a specific HumanMessage structure to pass images
    message = HumanMessage(
        content=[
            {"type": "text", "text": system_instructions},
            {"type": "text", "text": f"User Question: {query}"},
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"},
            },
        ]
    )
    
    # 5. Invoke the Vision Model
    try:
        response = vision_llm.invoke([message])
        final_answer = response.content
    except Exception as e:
        final_answer = f"An error occurred while processing the image: {str(e)}"
    
    return {
        "answer": f"👁️ **[Multi-Modal Vision Output]**\n\n{final_answer}",
        "route": "multimodal",
        "graphData": None
    }