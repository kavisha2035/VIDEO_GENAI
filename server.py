import os
import shutil
import threading
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from utils.audio_processor import process_input
from core.transciber import transcribe_all
from core.summarizer import summarize, generate_title
from core.extractor import extract_action_items, extract_key_decisions, extract_questions
from core.rag_engine import build_rag_chain, ask_question, load_rag_chain

app = FastAPI(title="AI Video Assistant API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "downloades"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Global states
processing_state = {
    "status": "idle",       # idle, processing, completed, failed
    "message": "",
    "progress": 0,
    "result": None,
    "error": None
}

active_rag_chain = None

class ChatRequest(BaseModel):
    question: str

class ProcessRequest(BaseModel):
    source: str
    language: str = "english"

class AnalyzeRequest(BaseModel):
    transcript: str

def run_video_qa_thread(source: str, language: str):
    global processing_state, active_rag_chain
    try:
        processing_state["status"] = "processing"
        processing_state["error"] = None
        processing_state["result"] = None

        # Step 1: Processing input (download/convert)
        processing_state["message"] = "Downloading YouTube audio or converting local file..."
        processing_state["progress"] = 25
        chunks = process_input(source)

        # Step 2: Audio splitting completed
        processing_state["message"] = f"Audio divided into {len(chunks)} chunk(s). Transcribing..."
        processing_state["progress"] = 50
        transcript = transcribe_all(chunks, language)
        
        if not transcript.strip():
            raise ValueError("Transcription failed. No text was generated.")

        # Step 3: Generating professional title
        processing_state["message"] = "Generating professional title..."
        processing_state["progress"] = 75
        title = generate_title(transcript)

        # Step 4: Build RAG Vector Store
        processing_state["message"] = "Building vector database for AI Chat..."
        processing_state["progress"] = 90
        active_rag_chain = build_rag_chain(transcript)

        # Step 5: Done
        processing_state["status"] = "completed"
        processing_state["message"] = "Video processing completed successfully!"
        processing_state["progress"] = 100
        processing_state["result"] = {
            "title": title,
            "transcript": transcript,
            "source": source
        }

    except Exception as e:
        print(f"Error in background Video Q&A pipeline: {e}")
        processing_state["status"] = "failed"
        processing_state["message"] = "An error occurred during video processing."
        processing_state["progress"] = 0
        processing_state["error"] = str(e)


def run_analyst_thread(transcript: str):
    global processing_state, active_rag_chain
    try:
        processing_state["status"] = "processing"
        processing_state["error"] = None
        processing_state["result"] = None

        if not transcript.strip():
            raise ValueError("No transcript text was provided.")

        # Step 1: Generating professional title
        processing_state["message"] = "Generating professional title..."
        processing_state["progress"] = 20
        title = generate_title(transcript)

        # Step 2: Summarizing
        processing_state["message"] = "Creating professional meeting summary..."
        processing_state["progress"] = 40
        summary = summarize(transcript)

        # Step 3: Extract items
        processing_state["message"] = "Extracting action items, key decisions, and questions..."
        processing_state["progress"] = 70
        action_items = extract_action_items(transcript)
        key_decisions = extract_key_decisions(transcript)
        open_questions = extract_questions(transcript)

        # Step 4: Build RAG Vector Store
        processing_state["message"] = "Building vector database for AI Chat..."
        processing_state["progress"] = 90
        active_rag_chain = build_rag_chain(transcript)

        # Step 5: Done
        processing_state["status"] = "completed"
        processing_state["message"] = "Meeting analysis completed successfully!"
        processing_state["progress"] = 100
        processing_state["result"] = {
            "title": title,
            "transcript": transcript,
            "summary": summary,
            "action_items": action_items,
            "key_decisions": key_decisions,
            "open_questions": open_questions,
            "source": "Pasted Transcript"
        }

    except Exception as e:
        print(f"Error in background analyst pipeline: {e}")
        processing_state["status"] = "failed"
        processing_state["message"] = "An error occurred during transcript analysis."
        processing_state["progress"] = 0
        processing_state["error"] = str(e)


@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        # Generate safe filename
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        return {"success": True, "file_path": os.path.abspath(file_path)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.post("/api/process")
async def start_process(request: ProcessRequest):
    global processing_state
    if processing_state["status"] == "processing":
        raise HTTPException(status_code=400, detail="A processing task is already running.")
    
    # Start pipeline in a separate thread to avoid HTTP timeout
    thread = threading.Thread(
        target=run_video_qa_thread,
        args=(request.source, request.language),
        daemon=True
    )
    thread.start()
    
    return {"success": True, "message": "Video processing started in background."}


@app.post("/api/analyze-transcript")
async def analyze_transcript(request: AnalyzeRequest):
    global processing_state
    if processing_state["status"] == "processing":
        raise HTTPException(status_code=400, detail="A processing task is already running.")
    
    # Start pipeline in a separate thread to avoid HTTP timeout
    thread = threading.Thread(
        target=run_analyst_thread,
        args=(request.transcript,),
        daemon=True
    )
    thread.start()
    
    return {"success": True, "message": "Transcript analysis started in background."}


@app.get("/api/status")
async def get_status():
    global processing_state
    return processing_state


@app.post("/api/chat")
async def chat_query(request: ChatRequest):
    global active_rag_chain
    if active_rag_chain is None:
        # Try loading from the stored vector database
        try:
            active_rag_chain = load_rag_chain()
        except Exception as e:
            raise HTTPException(
                status_code=400, 
                detail="No active meeting loaded. Please process a video/audio file first."
            )
            
    try:
        answer = ask_question(active_rag_chain, request.question)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"RAG Chat query failed: {str(e)}")


@app.post("/api/reset")
async def reset_state():
    global processing_state, active_rag_chain
    processing_state = {
        "status": "idle",
        "message": "",
        "progress": 0,
        "result": None,
        "error": None
    }
    active_rag_chain = None
    return {"success": True, "message": "State reset successfully."}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
