from langchain_huggingface import HuggingFaceEmbeddings
from langchain_postgres.vectorstores import PGVector

# 1. Configuration - Paste your REAL Neon connection string here!
CONNECTION_STRING = "your_postgres_connection_string_here"

def test_retrieval():


    # 2. Load the exact same embedding model used during ingestion
    print("Loading HuggingFace embedding model...")
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    
    # 3. Connect to the Neon database
    print("Connecting to Neon database...")
    vector_store = PGVector(
        embeddings=embeddings,
        collection_name="cv_research_papers",
        connection=CONNECTION_STRING,
        use_jsonb=True,
    )
    
    # 4. Define a test query
    query = "How does the architecture of YOLO compare to Faster R-CNN?"
    print(f"\nSearching for: '{query}'\n")
    
    # 5. Perform the semantic search (k=3 means get the top 3 chunks)
    results = vector_store.similarity_search_with_score(query, k=3)
    
    if not results:
        print("No results found.")
        return

    # 6. Print the results and their distance scores
    for i, (doc, score) in enumerate(results):
        print(f"--- Result {i+1} ---")
        print(f"Distance Score: {score:.4f} (Lower is usually better)") 
        print(f"Source Document: {doc.metadata.get('source', 'Unknown')}")
        print(f"Page Number: {doc.metadata.get('page', 'Unknown')}")
        print(f"Text Snippet: {doc.page_content[:300]}...\n")

if __name__ == "__main__":
    test_retrieval()
