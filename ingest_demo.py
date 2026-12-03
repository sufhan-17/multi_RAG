import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_postgres.vectorstores import PGVector

# 1. Configuration
# Paste your actual Neon connection string here (ensure "+psycopg" is right after "postgresql")
CONNECTION_STRING = "your_postgres_connection_string_here"
DATA_DIR = "./papers"

def ingest_batch():
    # 2. Setup the local embedding model
    print("Loading HuggingFace embedding model (this may take a moment on the first run)...")
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    
    # 1000 characters with 200 overlap preserves methodology context
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000, 
        chunk_overlap=200,
        length_function=len
    )
    
    all_chunks = []

    # 3. Check directory and load PDFs
    if not os.path.exists(DATA_DIR):
        print(f"Error: Directory '{DATA_DIR}' does not exist. Please create a folder named 'papers' in your project directory.")
        return

    for filename in os.listdir(DATA_DIR):
        if filename.endswith(".pdf"):
            filepath = os.path.join(DATA_DIR, filename)
            print(f"Processing: {filename}")
            
            loader = PyPDFLoader(filepath)
            chunks = loader.load_and_split(text_splitter)
            all_chunks.extend(chunks)
            
    print(f"\nExtracted {len(all_chunks)} total chunks.")

    if not all_chunks:
        print("No chunks extracted. Make sure there are PDF files in your ./papers folder.")
        return

    # 4. Upsert into PostgreSQL (Neon)
    print("Uploading to PostgreSQL (pgvector)...")
    vector_store = PGVector(
        embeddings=embeddings,
        collection_name="cv_research_papers",
        connection=CONNECTION_STRING,
        use_jsonb=True,
    )
    
    vector_store.add_documents(all_chunks)
    print("Batch ingestion complete!")

if __name__ == "__main__":
    ingest_batch()
