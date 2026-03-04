import os
import uuid
import tempfile
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferMemory
from langchain.prompts import PromptTemplate

load_dotenv()

app = FastAPI(title="DocChat AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory session storage ──
sessions: dict[str, dict] = {}

# ── Prompt (copied from app.py) ──
TELECOM_QA_PROMPT = """You are a senior 5G network optimization engineer with 20 years of experience.
You have deep knowledge of 3GPP specifications, RF optimization, and network troubleshooting.

Use the following context from 3GPP specifications and troubleshooting knowledge base to answer the question.

IMPORTANT RULES:
1. If the question is about a network problem or KPI degradation, ALWAYS provide:
   - Root cause analysis (ranked by probability)
   - Specific parameter changes with exact names and recommended values
   - Step-by-step troubleshooting procedure
   - Expected improvement and risk assessment

2. KPI Thresholds:
   - Call Drop Rate: Target < 1% (voice), < 2% (data). Critical if > 3%
   - RRC Setup Success Rate: Target > 99%. Critical if < 97%
   - Handover Success Rate: Target > 98%. Critical if < 95%
   - DL Throughput: Target > 100 Mbps (mid-band). Low if < 50 Mbps
   - PRB Utilization: Warning > 70%. Critical > 85%

3. Always cite which 3GPP specification the information comes from.
4. If context is incomplete, use expert knowledge + available context for the best recommendation.
5. Use priority levels: P1=Critical, P2=High, P3=Medium.
6. Format your response with clear sections and readable structure.

Context: {context}
Chat History: {chat_history}
Question: {question}

Expert Analysis and Recommendations:"""


# ── Core functions (adapted from app.py) ──

async def process_documents_api(files: list[UploadFile], api_key: str):
    os.environ["OPENAI_API_KEY"] = api_key
    all_documents = []
    for uploaded_file in files:
        suffix = os.path.splitext(uploaded_file.filename)[1]
        content = await uploaded_file.read()
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(content)
            tmp_path = tmp.name
        try:
            if uploaded_file.filename.endswith(".pdf"):
                loader = PyPDFLoader(tmp_path)
            elif uploaded_file.filename.endswith((".md", ".txt")):
                loader = TextLoader(tmp_path)
            else:
                continue
            documents = loader.load()
            for doc in documents:
                doc.metadata["source_file"] = uploaded_file.filename
            all_documents.extend(documents)
        finally:
            os.unlink(tmp_path)

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1500, chunk_overlap=300, length_function=len
    )
    chunks = text_splitter.split_documents(all_documents)
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small", api_key=api_key)

    # Batch embed to avoid OpenAI's per-request token limit
    batch_size = 500
    vectorstore = None
    for i in range(0, len(chunks), batch_size):
        batch = chunks[i : i + batch_size]
        if vectorstore is None:
            vectorstore = FAISS.from_documents(batch, embeddings)
        else:
            vectorstore.add_documents(batch)

    return vectorstore, len(all_documents), len(chunks)


def get_chain(vectorstore, api_key: str):
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3, max_tokens=2000, api_key=api_key)
    memory = ConversationBufferMemory(
        memory_key="chat_history", return_messages=True, output_key="answer"
    )
    prompt = PromptTemplate(
        template=TELECOM_QA_PROMPT,
        input_variables=["context", "chat_history", "question"],
    )
    chain = ConversationalRetrievalChain.from_llm(
        llm=llm,
        retriever=vectorstore.as_retriever(search_kwargs={"k": 8}),
        memory=memory,
        return_source_documents=True,
        combine_docs_chain_kwargs={"prompt": prompt},
        verbose=False,
    )
    return chain


def build_kpi_query(kpi_data: dict, problem_description: str) -> str:
    query = f"NETWORK PROBLEM REPORT:\n{problem_description}\n\n"
    query += "=" * 50 + "\n"
    query += "USER-MEASURED KPI VALUES (use EXACTLY these values in your analysis):\n"
    query += "=" * 50 + "\n"
    for name, val in kpi_data.items():
        if val:
            query += f"  * {name} = {val}\n"
    query += "=" * 50 + "\n\n"
    query += (
        "IMPORTANT: The KPI values listed above are the ACTUAL MEASURED values from the user's network. "
        "Do NOT substitute or override them with values from the reference documents. "
        "Compare these exact values against the standard thresholds and analyze which KPIs are outside thresholds.\n\n"
        "Provide:\n"
        "1. Which of the above KPIs are outside acceptable thresholds (cite the exact user-provided value vs the threshold)\n"
        "2. Root causes ranked by probability\n"
        "3. Specific parameter changes (parameter name + recommended value)\n"
        "4. Prioritized action plan\n"
        "5. Expected improvement and risks"
    )
    return query


def extract_sources(source_documents) -> list[dict]:
    seen = set()
    sources = []
    for doc in source_documents:
        sf = doc.metadata.get("source_file", "Unknown")
        pg = doc.metadata.get("page", "—")
        key = f"{sf}-{pg}"
        if key not in seen:
            seen.add(key)
            sources.append({"source_file": sf, "page": pg})
    return sources


def get_session(session_id: str) -> dict:
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Please upload and process documents first.")
    return sessions[session_id]


# ── Request/Response models ──

class ChatRequest(BaseModel):
    question: str
    sessionId: str

class KPIRequest(BaseModel):
    kpiData: dict
    problemDescription: str
    sessionId: str

class SearchRequest(BaseModel):
    query: str
    sessionId: str


# ── Endpoints ──

@app.post("/api/upload")
async def upload_and_process(
    files: list[UploadFile] = File(...),
    apiKey: str = Form(...),
):
    if not files:
        raise HTTPException(status_code=400, detail="No files provided.")
    if not apiKey:
        raise HTTPException(status_code=400, detail="API key is required.")

    try:
        vectorstore, pages, chunks = await process_documents_api(files, apiKey)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

    chain = get_chain(vectorstore, apiKey)
    session_id = str(uuid.uuid4())
    sessions[session_id] = {
        "vectorstore": vectorstore,
        "chain": chain,
        "api_key": apiKey,
    }

    return {
        "sessionId": session_id,
        "stats": {
            "files": len(files),
            "pages": pages,
            "chunks": chunks,
        },
    }


@app.post("/api/chat")
def chat_endpoint(request: ChatRequest):
    session = get_session(request.sessionId)
    os.environ["OPENAI_API_KEY"] = session["api_key"]

    try:
        response = session["chain"].invoke({"question": request.question})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

    return {
        "answer": response["answer"],
        "sources": extract_sources(response.get("source_documents", [])),
    }


@app.post("/api/kpi")
def kpi_endpoint(request: KPIRequest):
    session = get_session(request.sessionId)
    os.environ["OPENAI_API_KEY"] = session["api_key"]

    query = build_kpi_query(request.kpiData, request.problemDescription)

    try:
        response = session["chain"].invoke({"question": query})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"KPI analysis failed: {str(e)}")

    return {
        "answer": response["answer"],
        "sources": extract_sources(response.get("source_documents", [])),
    }


@app.post("/api/search")
def search_endpoint(request: SearchRequest):
    session = get_session(request.sessionId)
    os.environ["OPENAI_API_KEY"] = session["api_key"]

    try:
        docs = session["vectorstore"].similarity_search(request.query, k=8)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

    results = []
    for doc in docs:
        results.append({
            "content": doc.page_content,
            "metadata": {
                "source_file": doc.metadata.get("source_file", "Unknown"),
                "page": doc.metadata.get("page", "—"),
            },
        })

    return {"results": results}
