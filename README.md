# DocChat AI — 5G Network Intelligence

RAG-powered document Q&A built for telecom engineers. Upload 3GPP specs, troubleshooting guides, and network docs — then chat, analyze KPIs, and search across your knowledge base.

![Python](https://img.shields.io/badge/Python-3.9+-blue)
![React](https://img.shields.io/badge/React-19-61dafb)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688)
![LangChain](https://img.shields.io/badge/LangChain-0.3-green)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-orange)

---

## Features

- **Chat with Docs** — Ask questions about uploaded 3GPP specs and get answers with source citations
- **KPI Troubleshooter** — Enter network KPI values, describe the problem, get root cause analysis and parameter recommendations
- **3GPP Spec Search** — Semantic search across all uploaded specifications
- **Conversational memory** — Follow-up questions maintain context
- **Source citations** — Every answer shows which documents and pages were used

## Architecture

```
React UI (Vite + Tailwind)
    ↓ /api proxy
FastAPI Backend
    ↓
Upload → PyPDF/TextLoader → Text Splitter (1500-char chunks)
    → OpenAI Embeddings (text-embedding-3-small) → FAISS Vector Store
        → User Question → Semantic Retrieval (top 8 chunks)
            → LangChain ConversationalRetrievalChain
                → GPT-4o-mini generates answer with sources
```

## Tech Stack

| Component       | Technology                    |
|-----------------|-------------------------------|
| Frontend        | React 19, Vite, Tailwind CSS  |
| Backend         | FastAPI, Uvicorn              |
| LLM             | OpenAI GPT-4o-mini            |
| Embeddings      | OpenAI text-embedding-3-small |
| Vector Store    | FAISS (local, no server)      |
| RAG Framework   | LangChain                     |
| Document Loading| PyPDF, TextLoader             |
| Memory          | ConversationBufferMemory      |

## Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/kahramanmurat/docchat-ai.git
cd docchat-ai
```

### 2. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 3. Install frontend dependencies

```bash
cd docchat-ui
npm install
cd ..
```

### 4. Run the app

Start both servers (two terminals):

```bash
# Terminal 1 — Backend
uvicorn api:app --reload --port 8000

# Terminal 2 — Frontend
cd docchat-ui && npm run dev
```

Open **http://localhost:5173**

### 5. Use it

1. Enter your OpenAI API key in the sidebar
2. Upload 3GPP PDFs or troubleshooting guides (.md, .txt)
3. Click **Process Documents**
4. **Chat** — Ask questions about your specs
5. **KPI Troubleshooter** — Enter KPI values and describe network issues
6. **3GPP Search** — Search for specific parameters or procedures

## Project Structure

```
docchat-ai/
├── api.py                          # FastAPI backend (REST endpoints)
├── app.py                          # Legacy Streamlit app
├── requirements.txt                # Python dependencies
├── 5g_troubleshooting_knowledge_base.md
├── docchat-ui/                     # React frontend
│   ├── src/
│   │   ├── App.jsx                 # App shell, state management
│   │   ├── api/client.js           # API client (fetch wrappers)
│   │   └── components/
│   │       ├── MainContent.jsx     # Chat, KPI, Search panels
│   │       └── Sidebar.jsx         # Settings, file upload, mode selector
│   ├── vite.config.js              # Vite + Tailwind + API proxy
│   └── package.json
└── README.md
```

## API Endpoints

| Endpoint         | Method | Description                        |
|------------------|--------|------------------------------------|
| `/api/upload`    | POST   | Upload files + API key, get session |
| `/api/chat`      | POST   | Ask a question about your docs     |
| `/api/kpi`       | POST   | Analyze KPI values + get fixes     |
| `/api/search`    | POST   | Semantic search across documents   |

## Cost Estimate

- Embedding a 100-page PDF: ~$0.01
- Each question: ~$0.005
- Typical session: < $0.10

## Author

**Murat** — AI & Data Engineer with 15+ years of production experience in telecom data systems at Samsung, Verizon, and Sprint/T-Mobile.

## License

MIT License
