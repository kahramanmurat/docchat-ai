# 📄 DocChat AI — RAG-Powered Document Q&A

An AI-powered chatbot that lets you upload PDF documents and ask questions about their content using **Retrieval Augmented Generation (RAG)**.

Built with **LangChain**, **OpenAI**, **FAISS**, and **Streamlit**.

![Python](https://img.shields.io/badge/Python-3.9+-blue)
![LangChain](https://img.shields.io/badge/LangChain-0.3-green)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-orange)
![Streamlit](https://img.shields.io/badge/Streamlit-1.40-red)

---

## Features

- **Upload multiple PDFs** and chat with their contents
- **RAG pipeline**: documents are chunked, embedded, and stored in a FAISS vector database for fast semantic search
- **Conversational memory**: follow-up questions maintain context from earlier in the conversation
- **Source citations**: every answer shows which pages and sections were used
- **Cost-efficient**: uses `text-embedding-3-small` for embeddings and `gpt-4o-mini` for chat

## Architecture

```
PDF Upload → PyPDF Loader → Text Splitter (1000-char chunks)
    → OpenAI Embeddings → FAISS Vector Store
        → User Question → Semantic Retrieval (top 4 chunks)
            → LangChain ConversationalRetrievalChain
                → GPT-4o-mini generates answer with sources
```

## Tech Stack

| Component         | Technology                |
|-------------------|---------------------------|
| LLM               | OpenAI GPT-4o-mini        |
| Embeddings        | OpenAI text-embedding-3-small |
| Vector Store      | FAISS (local, no server)  |
| RAG Framework     | LangChain                 |
| Document Loading  | PyPDF                     |
| Frontend          | Streamlit                 |
| Memory            | ConversationBufferMemory  |

## Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/docchat-ai.git
cd docchat-ai
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Set up your API key

Either create a `.env` file:

```bash
cp .env.example .env
# Edit .env and add your OpenAI API key
```

Or enter it directly in the app sidebar.

### 4. Run the app

```bash
streamlit run app.py
```

The app opens at `http://localhost:8501`

### 5. Use it

1. Enter your OpenAI API key in the sidebar
2. Upload one or more PDFs
3. Click "Process Documents"
4. Start asking questions!

## Example Use Cases

- **Legal**: Upload contracts and ask "What are the termination clauses?"
- **Research**: Upload papers and ask "What methodology was used?"
- **Business**: Upload reports and ask "What was Q3 revenue?"
- **Telecom**: Upload 3GPP specs and ask "What are the KPI thresholds for 5G NR?"

## Project Structure

```
docchat-ai/
├── app.py              # Main Streamlit application
├── requirements.txt    # Python dependencies
├── .env.example        # API key template
└── README.md           # This file
```

## How It Works

1. **Document Ingestion**: PDFs are loaded and split into 1000-character chunks with 200-character overlap to preserve context at boundaries
2. **Embedding**: Each chunk is converted to a vector using OpenAI's `text-embedding-3-small` model
3. **Storage**: Vectors are stored in a local FAISS index for fast similarity search
4. **Retrieval**: When you ask a question, the 4 most semantically similar chunks are retrieved
5. **Generation**: GPT-4o-mini generates an answer using ONLY the retrieved context, reducing hallucinations
6. **Memory**: Conversation history is maintained so follow-up questions work naturally

## Cost Estimate

- Embedding a 100-page PDF: ~$0.01
- Each question: ~$0.005
- Total for a typical session: less than $0.10

## Author

**Murat** — AI & Data Engineer with 15+ years of production experience in telecom data systems at Samsung, Verizon, and Sprint/T-Mobile. Combining deep data engineering expertise with modern AI capabilities.

## License

MIT License — feel free to use and modify.
