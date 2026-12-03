import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_groq import ChatGroq
from langchain_experimental.graph_transformers import LLMGraphTransformer
from langchain_neo4j import Neo4jGraph

# 1. Load environment variables (.env)
load_dotenv()

print("Connecting to Neo4j AuraDB...")
# Neo4jGraph automatically reads NEO4J_URI, NEO4J_USERNAME, and NEO4J_PASSWORD from the environment
graph = Neo4jGraph(database="YOUR NAME")

# 2. Load and Chunk Documents (Same as Sprint 1)
print("Loading PDFs from papers/ directory...")
loader = PyPDFDirectoryLoader("papers/")
docs = loader.load()

text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
chunks = text_splitter.split_documents(docs)

# IMPORTANT: Graph extraction is token-heavy and slow. 
# We slice the array to only process the first 3 chunks for this initial test.
test_chunks = chunks[:3]
print(f"Extracting graph entities from {len(test_chunks)} chunks...")

# 3. Setup LLM and Graph Transformer
llm = ChatGroq(model="qwen/qwen3.8-27b", temperature=0)

# We tell the LLM exactly what types of nodes and relationships to look for in the text
llm_transformer = LLMGraphTransformer(
    llm=llm,
    allowed_nodes=["Paper", "Author", "Algorithm", "Dataset", "Metric"],
    allowed_relationships=["AUTHORED_BY", "PROPOSES_ALGORITHM", "EVALUATED_ON", "ACHIEVES_METRIC", "USES_METHOD"]
)

# 4. Extract Graph Data (This step asks the LLM to process the text)
graph_documents = llm_transformer.convert_to_graph_documents(test_chunks)
print(f"Extracted {len(graph_documents)} graph documents. Pushing to AuraDB...")

# 5. Push to Neo4j Cloud
graph.add_graph_documents(graph_documents, baseEntityLabel=True, include_source=True)

print("Graph ingestion complete! Open your Neo4j Aura console to view the graph.")
