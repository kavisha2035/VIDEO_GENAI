# Video GenAI: AI Meeting Assistant & Video Summarization System
## Project Documentation

Welcome to the comprehensive technical documentation for the **Video GenAI** project. This document provides a deep dive into the system's architecture, workflows, backend modules, frontend components, setup guides, and troubleshooting steps.

---

## 1. Executive Summary & Goals

**Video GenAI** is a state-of-the-art AI-powered platform that transforms video and audio content (e.g., YouTube recordings, local video meetings, uploaded files) into structured, actionable business intelligence. 

Key capabilities of the system:
1. **Multilingual Processing**: Supports local transcription of English speech or cloud-based Hinglish transcription & translation using specialized APIs.
2. **AI Summarization & Analysis**: Synthesizes transcriptions into bulleted summaries, action items with owners and deadlines, key decisions, and open questions.
3. **Conversational Intelligence (RAG)**: Indexes meeting content in a vector database so users can chat interactively with the meeting transcript using Retrieval-Augmented Generation.
4. **Intuitive User Interface**: Offers a premium, glassmorphic dashboard interface for uploading files, monitoring progress, managing checklist action items, and conversing with an AI agent.

---

## 2. System Architecture

The project is structured as a decoupled **Client-Server** application:
* **Frontend**: React application built with Vite, styled with custom glassmorphic CSS, utilizing Lucide React icons.
* **Backend**: FastAPI web server running Python 3.10+ alongside heavy-weight processing libraries (`Whisper`, `LangChain`, `ChromaDB`, `yt-dlp`, and `FFmpeg`/`pydub`).

### Data Flow & Processing Pipeline
Below is a sequence diagram showcasing how a video source moves through the system from ingestion to interactive RAG chat:

```mermaid
sequenceDiagram
    autonumber
    actor User as User (UI / CLI)
    participant Server as FastAPI Server / main.py
    participant Ingest as Audio Processor (yt-dlp / pydub)
    participant STT as Transcriber (Whisper / Sarvam AI)
    participant LLM as LLM Engine (Mistral AI via LangChain)
    participant VectorDB as Vector Store (Chroma & HF Embeddings)

    User->>Server: Submit Video Source (YouTube/File/Path) + Language
    Note over Server: Background pipeline starts in a thread
    Server->>Ingest: Download / Convert input to 16kHz Mono WAV
    Ingest-->>Server: Return chunked WAV paths (10m segments)
    
    Server->>STT: Send audio chunks for transcription
    alt English Language
        STT->>STT: Process locally via OpenAI Whisper (small)
    else Hinglish Language
        STT->>STT: Split into 25s pieces
        STT->>STT: Send to Sarvam AI STT-Translate API
    end
    STT-->>Server: Return full text transcript
    
    par Summarize and Extract
        Server->>LLM: Generate Title (first 2000 chars)
        Server->>LLM: Generate Summary (Map-Reduce on chunks)
        Server->>LLM: Extract Action Items, Key Decisions, Open Questions
    and Build Vector DB
        Server->>VectorDB: Chunk transcript (500 chars) & Embed
        VectorDB->>VectorDB: Save in Chroma DB (vector_db/)
    end
    
    Server-->>User: Pipeline Complete (Returns Title, Summary, Actions, Decisions, Questions)
    
    Note over User, Server: Interactive Chat Session (RAG)
    User->>Server: Ask question about the meeting
    Server->>VectorDB: Query relevant transcript context (k=4 similarity)
    VectorDB-->>Server: Return relevant transcript pieces
    Server->>LLM: Generate grounded answer (Context + Question)
    LLM-->>Server: Grounded Answer
    Server-->>User: Return Answer
```

---

## 3. Directory Layout & File Map

Here is an overview of the workspace structure. You can click on any file link to open it directly:

* **[requirements.txt](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/requirements.txt)**: Defines backend libraries (PyTorch, Whisper, LangChain, FastAPI, etc.).
* **[server.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/server.py)**: The FastAPI web server implementing API endpoints.
* **[main.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/main.py)**: The command-line interface (CLI) entry point for running the pipeline locally.
* **[utils/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/utils)**
  * **[audio_processor.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/utils/audio_processor.py)**: Audio extraction, conversion, and chunking logic.
* **[core/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core)**
  * **[transciber.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/transciber.py)**: Text transcription using local Whisper or Sarvam AI API.
  * **[summarizer.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/summarizer.py)**: LangChain-powered summarization and title generation.
  * **[extractor.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/extractor.py)**: Analytical extraction (action items, decisions, open questions).
  * **[vector_store.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/vector_store.py)**: Vector DB building, loading, and retriever configuration.
  * **[rag_engine.py](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/core/rag_engine.py)**: Integrates Chroma and Mistral AI into an interactive LCEL chain.
* **[frontend/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend)**
  * **[index.html](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/index.html)**: Main HTML structure.
  * **[vite.config.js](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/vite.config.js)**: Configures Vite React project.
  * **[package.json](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/package.json)**: Node dependencies (Lucide icons, React).
  * **[src/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src)**
    * **[main.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/main.jsx)**: React DOM mount.
    * **[App.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/App.jsx)**: Central state coordinator, polling loop, and core layout.
    * **[App.css](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/App.css)** & **[index.css](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/index.css)**: Glassmorphic theme styles.
    * **[components/](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/components)**
      * **[Sidebar.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/components/Sidebar.jsx)**: Fixed side navigation panel.
      * **[SourceLoader.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/components/SourceLoader.jsx)**: Upload zone / URL input / language toggler.
      * **[HeroCard.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/components/HeroCard.jsx)**: Renders active session headers and YouTube thumbnails.
      * **[NotesCard.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/components/NotesCard.jsx)**: Displays interactive summary, action item checklist, decisions, and open questions.
      * **[TranscriptCard.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/components/TranscriptCard.jsx)**: Turns raw transcript block into conversational bubbles with timestamps.
      * **[ChatCard.jsx](file:///c:/Users/kavis/Downloads/VIDEO_GENAI/frontend/src/components/ChatCard.jsx)**: Interactive RAG chat window with suggested prompts.

---

## 4. Detailed Module Analysis

### 4.1 Ingestion & Audio Processing (`utils/audio_processor.py`)
This module standardizes incoming media sources into segmented audio files.
* **YouTube Ingestion (`download_youtube_audio`)**:
  Downloads audio stream as WAV format using `yt-dlp`. To bypass bot protection blocks:
  1. Checks for a local `cookies.txt` file in the workspace or parent directory.
  2. If `cookies.txt` is absent, iterates through Chrome, Edge, Opera, and Firefox local cookies using the `cookiesfrombrowser` option.
  3. Falls back to download without cookies if all extraction methods fail.
* **Local Ingestion (`convert_to_wav`)**:
  Uses `pydub` to convert local media (MP3, MP4, MKV, M4A) into mono, 16kHz WAV format (the default standard expected by Whisper and speech processors).
* **Chunking (`chunk_audio`)**:
  Splits WAV audio into 10-minute segments (`chunk_minutes = 10`) to prevent out-of-memory issues locally and stay within HTTP file limits of translation endpoints.

### 4.2 Transcription (`core/transciber.py`)
Routes chunks based on user's target language:
1. **English Option**:
   * Uses OpenAI's **Whisper** model locally (controlled by `WHISPER_MODEL` in `.env`, defaults to `small`).
   * Loads Whisper model lazily using a global singleton pattern to avoid memory overhead.
2. **Hinglish Option**:
   * Leverages the **Sarvam AI STT-Translate API** (`/speech-to-text-translate`) to transcribe mixed Hindi-English speech directly into translated English text.
   * Since the Sarvam synchronous API enforces a strict $\le 30$ second limit, the transcriber slices the 10-minute chunks into 25-second pieces (`SARVAM_PIECE_SECONDS = 25`), runs them against Sarvam, and stitches the text transcripts.

### 4.3 Summarization (`core/summarizer.py`)
Handles building meeting titles and bulleted summary cards.
* Powered by LangChain's expression language (LCEL) and Mistral AI's `mistral-small-latest` model.
* **Map-Reduce Summary Pipeline**:
  To summarize long transcripts without running into LLM context length issues:
  1. **Map Step**: Text is split into 3,000-character chunks with a 200-character overlap. Each chunk is summarized independently.
  2. **Reduce Step**: Partial summaries are combined together, and a final professional summary is written in bullet points.
* **Title Generation**:
  Instructs the LLM to inspect the first 2,000 characters of the transcript and produce a concise title of at most 8 words.

### 4.4 Feature Extraction (`core/extractor.py`)
Extracts three distinct analytical outputs from the full transcript text:
1. **Action Items**: Returns a numbered list detailing Task descriptions, Assigned Owner, and Deadlines (defaulting to 'Not specified' if unmentioned).
2. **Key Decisions**: Extracts strategic agreements or choices made in the meeting.
3. **Open Questions**: Isolates topics requiring research or unresolved queries.

### 4.5 Vector Database & RAG Engine (`core/vector_store.py` & `core/rag_engine.py`)
Facilitates index search and interactive QA.
* **Vector Store (`core/vector_store.py`)**:
  * Splits the final transcript text into small paragraphs of 500 characters (overlap: 50 characters).
  * Generates vector embeddings on CPU using HuggingFace's `all-MiniLM-L6-v2` model.
  * Stores embedding arrays locally in a **ChromaDB** database located in the `vector_db/` folder.
* **RAG Engine (`core/rag_engine.py`)**:
  * Creates an LCEL chain combining a ChromaDB retriever (searching top $k=4$ matching fragments) and the Mistral LLM.
  * Ensures answer validation via system prompts: if the retrieved context does not answer the user question, the model responds with: `"I could not find this information in the meeting transcript."`

---

## 5. Frontend Deep-Dive

The frontend application coordinates user actions and visualizes results.

### 5.1 Dynamic Dashboards & Polling
* When a processing request is initiated (`handleStartProcess` in `App.jsx`), a `POST` request is sent to `/api/process`.
* The server responds instantly with `{"success": true}` while processing runs in a separate thread.
* The frontend sets `isProcessing` to `true`, switching the UI into a loading state that polls `/api/status` every 1.5 seconds.
* A progress bar is calculated in real-time corresponding to:
  * Ingestion ($15\%$)
  * Transcription ($35\%$)
  * Summarization ($65\%$)
  * Extraction ($85\%$)
  * RAG Indexing ($95\%$)
  * Completion ($100\%$)

### 5.2 Interactive Notes Parser (`components/NotesCard.jsx`)
Takes the raw markdown/text outputs returned by the backend and builds custom interactive elements:
* **Checkbox Toggle**: Tracks user tasks. Clicking an item toggles its state and updates the status counter (`X / Y Completed`).
* **Regex Extraction**:
  Matches string patterns using regex (`/(?:owner|assigned to):\s*([a-zA-Z\s]+?)/i` and `/deadline:\s*(.+)/i`) to extract owner names and deadline dates from text lists.
  Renders them into stylized metadata badges:
  $$\text{Owner: John Doe} \quad \text{Due: Not specified}$$

### 5.3 Live Conversation Card (`components/ChatCard.jsx`)
* Direct messaging layout that queries the `/api/chat` RAG endpoint.
* Contains a typing loader animation (`.typing-indicator-dot` CSS pulsers).
* Includes quick-actions (preset prompt chips) so users can test the retrieval system with one click.

---

## 6. Config, Secrets, & Setup

The backend relies on the `.env` file to hold secret API keys and model options.

### 6.1 Configuration Variables (`.env`)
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

### 6.2 Setup Instructions

#### A. Backend Setup
1. Verify that Python 3.10+ is installed.
2. Setup a virtual environment:
   ```powershell
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   ```
3. Install required packages:
   ```powershell
   pip install -r requirements.txt
   ```
   > **Note on system dependencies:** The `pydub` library requires **FFmpeg** to handle audio conversion. Ensure FFmpeg is installed and added to your system's PATH.

4. Start the backend development server:
   ```powershell
   python server.py
   ```
   The API server will listen on `http://localhost:8000`.

#### B. Frontend Setup
1. Ensure Node.js is installed.
2. Navigate into the frontend folder:
   ```bash
   cd frontend
   ```
3. Install packages:
   ```bash
   npm install
   ```
4. Start the frontend developer server:
   ```bash
   npm run dev
   ```
   The user interface will run on `http://localhost:5173`.

#### C. Running CLI Pipeline
If you prefer terminal execution without a browser:
```powershell
python main.py
```
This prompts for the YouTube URL or local file path, executes the pipeline, displays the summary, and launches a command-line chat session.

---

## 7. Troubleshooting

### `ModuleNotFoundError: No module named 'yt_dlp'`
This error occurs if the Python interpreter runs outside your active virtual environment or if dependencies were not installed correctly.

**Resolution Steps**:
1. Check if the virtual environment is active in your terminal (you should see `(.venv)` in your prompt). If not, activate it:
   ```powershell
   .venv\Scripts\Activate.ps1
   ```
2. Re-install all dependencies defined in `requirements.txt`:
   ```powershell
   pip install -r requirements.txt
   ```
3. Verify that `yt-dlp` works by running:
   ```powershell
   python -c "import yt_dlp; print(yt_dlp.__version__)"
   ```
