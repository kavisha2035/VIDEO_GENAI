# Video GenAI: AI Meeting Assistant & Video Summarization System

Video GenAI is a decoupled, modern **Client-Server** application that transforms video and audio content (e.g., YouTube videos, local meeting recordings, uploaded files) into structured, actionable business intelligence.

---

## 🚀 Key Capabilities

1. **Multilingual Processing**: Supports local transcription of English speech or cloud-based Hinglish transcription & translation using specialized APIs.
2. **AI Summarization & Analysis**: Synthesizes transcriptions into bulleted summaries, action items with owners and deadlines, key decisions, and open questions using Mistral AI.
3. **Conversational Intelligence (RAG)**: Indexes meeting content in a local Chroma vector database so users can chat interactively with the meeting transcript.
4. **Intuitive User Interface**: Offers a premium, glassmorphic dashboard interface for uploading files, monitoring progress, managing checklist action items, and conversing with an AI agent.

---

## 📁 Workspace Directory Structure

- **[requirements.txt](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/requirements.txt)**: Defines Python packages required for audio/video processing, Whisper STT, LangChain, FastAPI, and Chroma DB.
- **[server.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/server.py)**: The FastAPI web server implementing the REST APIs.
- **[main.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/main.py)**: Command-line interface (CLI) to run the processing and chat pipeline locally in the terminal.
- **[core/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core)**
  - **[transciber.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/transciber.py)**: Local Whisper (English) or Sarvam AI API (Hinglish) speech transcription.
  - **[summarizer.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/summarizer.py)**: LangChain-powered summarization and title generation.
  - **[extractor.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/extractor.py)**: Analytical extraction of action items, decisions, and open questions.
  - **[vector_store.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/vector_store.py)**: Document splitting, embedding generation (MiniLM-L6-v2), and Chroma database setup.
  - **[rag_engine.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/rag_engine.py)**: Builds and loads RAG chain for question answering.
- **[utils/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/utils)**
  - **[audio_processor.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/utils/audio_processor.py)**: High-level media downloading and WAV audio conversion/segmentation using `yt-dlp` and `pydub`.
- **[frontend/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend)**
  - **[package.json](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/package.json)**: Vite-React application configurations and JS packages.
  - **[src/App.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/App.jsx)**: Main dashboard page containing UI layout, API state, and background status polling.
  - **[src/App.css](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/App.css)** & **[src/index.css](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/index.css)**: Glassmorphic theme styles.

---

## 🛠️ Configuration & Secrets

Ensure you have a **[.env](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/.env)** file at the root of the project:

```bash
# Language Model API Config
MISTRAL_API_KEY="your-mistral-api-key-here"

# Vector Database Embeddings
HUGGINGFACEHUB_API_TOKEN="your-huggingface-token-here"

# Hinglish Speech Translation API
SARVAM_API_KEY="your-sarvam-key-here"
SARVAM_STT_MODEL="saaras:v2.5"

# Whisper Local Model Type (tiny, base, small, medium, large)
WHISPER_MODEL="small"
```

---

## ⚙️ Setup & Installation

### A. Backend Setup
1. **Prerequisites**: Verify that **Python 3.10+** and **FFmpeg** are installed and available in your system's `PATH`.
2. Setup a virtual environment:
   ```powershell
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Start the backend server:
   ```powershell
   python server.py
   ```
   The backend API will run on `http://localhost:8000`.

### B. Frontend Setup
1. **Prerequisites**: Verify that **Node.js** is installed.
2. Navigate to the frontend directory:
   ```powershell
   cd frontend
   ```
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Run the frontend development server:
   ```powershell
   npm run dev
   ```
   The UI dashboard will open on `http://localhost:5173`.

### C. CLI Local Runner
Alternatively, you can run the processing and chat directly in your terminal:
```powershell
python main.py
```

---

## 🔌 API Reference

The backend exposes the following FastAPI endpoints:
- **`POST /api/upload`**: Uploads local audio/video file for ingestion.
- **`POST /api/process`**: Submits a YouTube URL or a local file path to start background processing (transcription, summarization, extraction, RAG index creation).
- **`POST /api/analyze-transcript`**: Submits raw meeting text/transcript directly to perform analysis (summarization, extraction, RAG index creation).
- **`GET /api/status`**: Polls the current state, progress, and results of the active background job.
- **`POST /api/chat`**: Queries the Chroma vector database to chat with the processed meeting context.
- **`POST /api/reset`**: Resets the global backend state (deletes active session/loaded database).

---

## ❓ Troubleshooting & FAQs

- **`ModuleNotFoundError: No module named 'yt_dlp'`**:
  Make sure you are running Python inside your active virtual environment. Activate it using:
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
- **Audio conversion fails**:
  Ensure that **FFmpeg** is correctly installed on your system. If on Windows, add the path to the bin folder of FFmpeg to your System Environment Variables.
