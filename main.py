from typing import List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from rag_pipeline import generate_answer, generate_graph_answer, get_graph_visualization_data, generate_agentic_answer, generate_corrective_answer, generate_multimodal_answer


app = FastAPI(title="Multi-RAG Autonomous Research Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str
    mode: str
    # Added to accept chat history from the frontend
    history: Optional[List[dict]] = []
    image: Optional[str] = None

@app.get("/api/graph-data")
async def graph_data_endpoint():
    data = get_graph_visualization_data()
    return data

@app.post("/api/chat")
async def chat_endpoint(req: ChatRequest):
    print(f"Received query: '{req.question}' via {req.mode} engine.")

    if req.mode == "hybrid":
        # Passing chat_history to the engine
        answer = generate_answer(req.question, chat_history=req.history)
        return {"answer": answer}

    elif req.mode == "graph":
        # Passing chat_history to the engine
        result = generate_graph_answer(req.question, chat_history=req.history)
        return {
            "answer": result.get("answer", ""),
            "graphData": result.get("graphData", {"nodes": [], "links": []})
        }

    elif req.mode == "agentic":
        result = generate_agentic_answer(req.question, chat_history=req.history, base64_image=req.image)
        return {
            "answer": result.get("answer", ""),
            "route": result.get("route", "vector"),
            "graphData": result.get("graphData")
        }

    elif req.mode == "crag":
        # <--- Add this new execution block for Corrective RAG
        result = generate_corrective_answer(req.question, chat_history=req.history)
        return result      

    elif req.mode == "multimodal":
        # <--- Add this block for handling image processing
        if not req.image:
            return {"answer": "Error: Multi-Modal engine requires an uploaded image."}
        result = generate_multimodal_answer(req.question, base64_image=req.image, chat_history=req.history)
        return result  

    else:
        return {"answer": f"Engine mode '{req.mode}' is not recognized."}