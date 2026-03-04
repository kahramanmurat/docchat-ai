import streamlit as st
import os
import tempfile
from dotenv import load_dotenv
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferMemory
from langchain.prompts import PromptTemplate

load_dotenv()

# --- Page Config ---
st.set_page_config(
    page_title="DocChat AI — 5G Network Intelligence",
    page_icon="📡",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ==========================================
# MASSIVE CSS OVERRIDE — Forces all Streamlit
# native widgets to render large and readable
# ==========================================
st.markdown(
    """
<style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

    /* ====== GLOBAL FONT ====== */
    html, body, [class*="css"] {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
    }

    /* ====== ALL BODY TEXT — 18px minimum ====== */
    .stApp p,
    .stApp li,
    .stApp span,
    .stApp div,
    .stMarkdown p,
    .stMarkdown li,
    .stMarkdown span,
    .element-container p,
    .element-container span,
    .element-container div {
        font-size: 18px !important;
        color: #000000 !important;
        line-height: 1.8 !important;
        font-weight: 500 !important;
    }

    /* ====== ALL LABELS — 17px bold ====== */
    label,
    .stApp label,
    .stTextInput label,
    .stNumberInput label,
    .stSelectbox label,
    .stTextArea label,
    .stFileUploader label,
    .stRadio label,
    [data-testid="stWidgetLabel"] p,
    [data-testid="stWidgetLabel"] label {
        font-size: 17px !important;
        font-weight: 700 !important;
        color: #000000 !important;
    }

    /* ====== ALL INPUTS — 17px ====== */
    input, textarea, select,
    .stApp input,
    .stApp textarea,
    .stApp select,
    .stTextInput input,
    .stNumberInput input,
    .stTextArea textarea,
    [data-testid="stTextInput"] input,
    [data-testid="stNumberInput"] input {
        font-size: 17px !important;
        color: #000000 !important;
        font-weight: 500 !important;
    }

    /* ====== CHAT MESSAGES — 20px ====== */
    [data-testid="stChatMessage"] p,
    [data-testid="stChatMessage"] li,
    [data-testid="stChatMessage"] span,
    [data-testid="stChatMessage"] div {
        font-size: 20px !important;
        line-height: 1.9 !important;
        color: #000000 !important;
        font-weight: 500 !important;
    }

    /* ====== SIDEBAR ====== */
    section[data-testid="stSidebar"] {
        background: #f0f0f0 !important;
    }
    section[data-testid="stSidebar"] p,
    section[data-testid="stSidebar"] span,
    section[data-testid="stSidebar"] label,
    section[data-testid="stSidebar"] div,
    section[data-testid="stSidebar"] li {
        font-size: 16px !important;
        color: #000000 !important;
        font-weight: 600 !important;
    }
    section[data-testid="stSidebar"] input,
    section[data-testid="stSidebar"] textarea {
        font-size: 16px !important;
        color: #000000 !important;
    }

    /* ====== BUTTONS — Large and Bold ====== */
    .stButton button,
    .stButton > button {
        font-size: 18px !important;
        font-weight: 800 !important;
        padding: 14px 28px !important;
        border-radius: 10px !important;
        letter-spacing: 0.3px !important;
    }
    .stButton button[kind="primary"],
    button[kind="primary"] {
        background-color: #0055bb !important;
        color: #ffffff !important;
        border: none !important;
    }
    .stButton button[kind="primary"]:hover {
        background-color: #003d88 !important;
    }

    /* ====== RADIO BUTTONS ====== */
    .stRadio > div label,
    .stRadio label {
        font-size: 17px !important;
        font-weight: 700 !important;
        color: #000000 !important;
    }

    /* ====== EXPANDER ====== */
    [data-testid="stExpander"] summary,
    [data-testid="stExpander"] summary span,
    .streamlit-expanderHeader {
        font-size: 17px !important;
        font-weight: 800 !important;
        color: #000000 !important;
    }

    /* ====== ALERTS ====== */
    .stAlert p,
    [data-testid="stAlert"] p {
        font-size: 18px !important;
        font-weight: 700 !important;
        color: #000000 !important;
    }

    /* ====== CAPTIONS — Still readable ====== */
    small, .stCaption, [data-testid="stCaptionContainer"] p {
        font-size: 15px !important;
        color: #222222 !important;
        font-weight: 600 !important;
    }

    /* ====== FILE UPLOADER ====== */
    [data-testid="stFileUploader"] p,
    [data-testid="stFileUploader"] span,
    [data-testid="stFileUploader"] small,
    [data-testid="stFileUploader"] button {
        font-size: 15px !important;
        color: #000000 !important;
        font-weight: 600 !important;
    }

    /* ====== SPINNER ====== */
    .stSpinner p, .stSpinner div {
        font-size: 18px !important;
        font-weight: 700 !important;
        color: #000000 !important;
    }

    /* ====== SELECTBOX ====== */
    [data-testid="stSelectbox"] div,
    [data-testid="stSelectbox"] span {
        font-size: 16px !important;
        color: #000000 !important;
    }

    /* ====== METRICS ====== */
    [data-testid="stMetricValue"] {
        font-size: 36px !important;
        font-weight: 900 !important;
        color: #000000 !important;
    }
    [data-testid="stMetricLabel"] p {
        font-size: 16px !important;
        font-weight: 800 !important;
        color: #222222 !important;
    }

    /* ====== MARKDOWN HEADERS ====== */
    .stApp h1, .stMarkdown h1 { font-size: 42px !important; font-weight: 900 !important; color: #000 !important; }
    .stApp h2, .stMarkdown h2 { font-size: 34px !important; font-weight: 900 !important; color: #000 !important; }
    .stApp h3, .stMarkdown h3 { font-size: 28px !important; font-weight: 800 !important; color: #000 !important; }
    .stApp h4, .stMarkdown h4 { font-size: 22px !important; font-weight: 800 !important; color: #000 !important; }

    /* ====== CHAT INPUT ====== */
    [data-testid="stChatInput"] textarea {
        font-size: 18px !important;
        font-weight: 500 !important;
        color: #000000 !important;
    }

    /* ====== TOOLTIP / HELP ====== */
    .stTooltipIcon {
        font-size: 16px !important;
    }

    /* ====== FIX DARK INPUTS — Force light backgrounds ====== */
    input,
    textarea,
    select,
    .stTextInput input,
    .stNumberInput input,
    .stTextArea textarea,
    .stSelectbox > div > div,
    [data-testid="stTextInput"] input,
    [data-testid="stNumberInput"] input,
    [data-testid="stTextArea"] textarea,
    section[data-testid="stSidebar"] input,
    section[data-testid="stSidebar"] textarea,
    section[data-testid="stSidebar"] select,
    section[data-testid="stSidebar"] .stTextInput input,
    section[data-testid="stSidebar"] [data-testid="stTextInput"] input {
        background-color: #ffffff !important;
        color: #000000 !important;
        border: 2px solid #cccccc !important;
        border-radius: 8px !important;
    }

    /* ====== FIX PASSWORD INPUT ====== */
    input[type="password"],
    section[data-testid="stSidebar"] input[type="password"] {
        background-color: #ffffff !important;
        color: #000000 !important;
        border: 2px solid #cccccc !important;
    }

    /* ====== FIX PLACEHOLDER TEXT ====== */
    input::placeholder,
    textarea::placeholder,
    section[data-testid="stSidebar"] input::placeholder {
        color: #888888 !important;
        opacity: 1 !important;
    }

    /* ====== FIX FILE UPLOADER — Light background ====== */
    [data-testid="stFileUploader"] > div,
    [data-testid="stFileUploader"] > div > div,
    [data-testid="stFileUploadDropzone"],
    section[data-testid="stSidebar"] [data-testid="stFileUploadDropzone"],
    section[data-testid="stSidebar"] [data-testid="stFileUploader"] > div {
        background-color: #f5f5f5 !important;
        border: 2px dashed #999999 !important;
        border-radius: 10px !important;
        color: #000000 !important;
    }
    [data-testid="stFileUploadDropzone"] p,
    [data-testid="stFileUploadDropzone"] span,
    [data-testid="stFileUploadDropzone"] small,
    [data-testid="stFileUploadDropzone"] div {
        color: #333333 !important;
    }

    /* ====== FIX BROWSE FILES BUTTON ====== */
    [data-testid="stFileUploadDropzone"] button,
    [data-testid="baseButton-secondary"] {
        background-color: #0055bb !important;
        color: #ffffff !important;
        border: none !important;
        font-weight: 700 !important;
        font-size: 15px !important;
        padding: 8px 20px !important;
        border-radius: 8px !important;
    }

    /* ====== FIX ALL SECONDARY / DEFAULT BUTTONS ====== */
    .stButton button:not([kind="primary"]),
    section[data-testid="stSidebar"] .stButton button {
        background-color: #0055bb !important;
        color: #ffffff !important;
        border: none !important;
    }
    section[data-testid="stSidebar"] .stButton button:hover {
        background-color: #003d88 !important;
    }

    /* ====== FIX SELECTBOX DROPDOWN ====== */
    [data-testid="stSelectbox"] > div > div,
    [data-testid="stSelectbox"] [data-baseweb="select"] > div {
        background-color: #ffffff !important;
        color: #000000 !important;
        border: 2px solid #cccccc !important;
    }
    [data-baseweb="select"] span,
    [data-baseweb="select"] div {
        color: #000000 !important;
    }

    /* ====== FIX DROPDOWN MENU ====== */
    [data-baseweb="popover"],
    [data-baseweb="popover"] ul,
    [data-baseweb="popover"] li,
    [data-baseweb="menu"],
    [role="listbox"],
    [role="option"] {
        background-color: #ffffff !important;
        color: #000000 !important;
    }
    [role="option"]:hover {
        background-color: #e6f2ff !important;
    }

    /* ====== FIX ICON BUTTONS (eye icon, etc) ====== */
    button[kind="icon"],
    [data-testid="stTextInput"] button,
    .stTextInput button {
        color: #555555 !important;
        background: transparent !important;
    }

    /* ====== FIX NUMBER INPUT STEPPERS ====== */
    [data-testid="stNumberInput"] button {
        background-color: #eeeeee !important;
        color: #000000 !important;
        border: 1px solid #cccccc !important;
    }

    /* ====== FIX SIDEBAR BACKGROUND ====== */
    section[data-testid="stSidebar"] > div {
        background-color: #f0f0f0 !important;
    }

    /* ====== FIX RADIO BUTTONS ====== */
    .stRadio > div {
        background-color: transparent !important;
    }
    .stRadio [data-testid="stMarkdownContainer"] p {
        color: #000000 !important;
    }

    /* ====== HIDE DEFAULTS ====== */
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}

    /* ====== HR ====== */
    hr {
        border-color: #bbbbbb !important;
        border-width: 2px !important;
    }
</style>
""",
    unsafe_allow_html=True,
)


# ==========================================
# CUSTOM PROMPT
# ==========================================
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


# ==========================================
# CORE FUNCTIONS
# ==========================================
def process_documents(uploaded_files):
    all_documents = []
    for uploaded_file in uploaded_files:
        suffix = os.path.splitext(uploaded_file.name)[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(uploaded_file.getbuffer())
            tmp_path = tmp.name
        try:
            if uploaded_file.name.endswith(".pdf"):
                loader = PyPDFLoader(tmp_path)
            elif uploaded_file.name.endswith((".md", ".txt")):
                loader = TextLoader(tmp_path)
            else:
                continue
            documents = loader.load()
            for doc in documents:
                doc.metadata["source_file"] = uploaded_file.name
            all_documents.extend(documents)
        finally:
            os.unlink(tmp_path)

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1500, chunk_overlap=300, length_function=len
    )
    chunks = text_splitter.split_documents(all_documents)
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    vectorstore = FAISS.from_documents(chunks, embeddings)
    return vectorstore, len(all_documents), len(chunks)


def get_chain(vectorstore):
    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3, max_tokens=2000)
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


def build_kpi_query(kpi_data, problem_description):
    query = f"NETWORK PROBLEM REPORT:\n{problem_description}\n\nCURRENT KPI VALUES:\n"
    for name, val in kpi_data.items():
        if val:
            query += f"- {name}: {val}\n"
    query += (
        "\nAnalyze which KPIs are outside thresholds. "
        "Provide root causes, specific parameter changes (name + value), "
        "a prioritized action plan, expected improvement, and risks."
    )
    return query


# ==========================================
# SESSION STATE
# ==========================================
for key, default in {
    "vectorstore": None,
    "chain": None,
    "messages": [],
    "doc_stats": None,
    "mode": "chat",
}.items():
    if key not in st.session_state:
        st.session_state[key] = default


# ==========================================
# SIDEBAR — All text via st.markdown with
# forced inline styles
# ==========================================
with st.sidebar:
    st.markdown(
        '<h2 style="font-size:24px; font-weight:900; color:#000; margin:0 0 16px 0; '
        'letter-spacing:0.5px;">⚙️ SETTINGS</h2>',
        unsafe_allow_html=True,
    )
    api_key = st.text_input("OpenAI API Key", type="password", placeholder="sk-...")
    if api_key:
        os.environ["OPENAI_API_KEY"] = api_key

    st.markdown(
        '<hr style="border:1px solid #ccc; margin:20px 0;">', unsafe_allow_html=True
    )
    st.markdown(
        '<h2 style="font-size:24px; font-weight:900; color:#000; margin:0 0 8px 0; '
        'letter-spacing:0.5px;">📁 DOCUMENTS</h2>',
        unsafe_allow_html=True,
    )
    st.markdown(
        '<p style="font-size:16px; font-weight:600; color:#222; line-height:1.6; margin-bottom:12px;">'
        "Upload 3GPP specs (.pdf) and the troubleshooting knowledge base (.md)</p>",
        unsafe_allow_html=True,
    )
    uploaded_files = st.file_uploader(
        "Upload files", type=["pdf", "md", "txt"], accept_multiple_files=True
    )
    process_btn = st.button(
        "⚡ Process Documents", use_container_width=True, type="primary"
    )

    st.markdown(
        '<hr style="border:1px solid #ccc; margin:20px 0;">', unsafe_allow_html=True
    )
    st.markdown(
        '<h2 style="font-size:24px; font-weight:900; color:#000; margin:0 0 12px 0; '
        'letter-spacing:0.5px;">🔀 MODE</h2>',
        unsafe_allow_html=True,
    )
    mode_choice = st.radio(
        "Select mode:",
        ["Chat with Docs", "KPI Troubleshooter"],
        label_visibility="collapsed",
    )
    st.session_state.mode = "chat" if mode_choice == "Chat with Docs" else "kpi"

    st.markdown(
        '<hr style="border:1px solid #ccc; margin:20px 0;">', unsafe_allow_html=True
    )
    st.markdown(
        '<p style="text-align:center; font-size:15px; font-weight:700; color:#444; margin-top:16px;">'
        'Built by <span style="color:#000;">Murat</span><br>'
        '<span style="font-size:13px; font-weight:600; color:#666;">AI + Data Engineering</span></p>',
        unsafe_allow_html=True,
    )


# ==========================================
# HEADER — Huge, inline-styled, impossible to miss
# ==========================================
st.markdown(
    """
    <div style="
        background: #ffffff;
        padding: 36px 40px;
        border-radius: 12px;
        margin-bottom: 32px;
        border: 1px solid #bbbbbb;
        border-left: 8px solid #0055bb;
        box-shadow: 0 3px 10px rgba(0,0,0,0.08);
    ">
        <h1 style="font-size: 42px !important; font-weight: 900 !important; color: #000000 !important; margin: 0 !important; line-height: 1.1 !important;">
            📡 DocChat AI
        </h1>
        <p style="font-size: 22px !important; font-weight: 600 !important; color: #111111 !important; margin: 10px 0 0 0 !important; line-height: 1.5 !important;">
            5G Network Intelligence — Troubleshoot, Optimize, Understand
        </p>
        <div style="
            display: inline-block;
            background: #d9ecff;
            color: #003380;
            font-size: 15px !important;
            font-weight: 900 !important;
            padding: 8px 20px;
            border-radius: 6px;
            margin-top: 16px;
            letter-spacing: 0.8px;
            border: 2px solid #80b3ff;
        ">
            POWERED BY RAG + 3GPP SPECS + OPENAI
        </div>
    </div>
    """,
    unsafe_allow_html=True,
)


# ==========================================
# PROCESS DOCUMENTS
# ==========================================
if process_btn and uploaded_files:
    if not api_key:
        st.error("⚠️ Enter your OpenAI API key in the sidebar first.")
    else:
        with st.spinner("Processing documents — embedding and indexing..."):
            vs, pages, chunks = process_documents(uploaded_files)
            st.session_state.vectorstore = vs
            st.session_state.chain = get_chain(vs)
            st.session_state.messages = []
            st.session_state.doc_stats = {
                "files": len(uploaded_files),
                "pages": pages,
                "chunks": chunks,
            }
        st.success("✅ Documents processed — ready to go!")


# ==========================================
# STATS ROW
# ==========================================
if st.session_state.doc_stats:
    s = st.session_state.doc_stats
    c1, c2, c3 = st.columns(3)
    for col, number, label in [
        (c1, s["files"], "FILES LOADED"),
        (c2, s["pages"], "TOTAL PAGES"),
        (c3, s["chunks"], "KNOWLEDGE CHUNKS"),
    ]:
        with col:
            st.markdown(
                f"""<div style="background:#fff; border:2px solid #bbb; border-radius:12px;
                padding:24px; text-align:center; box-shadow:0 2px 6px rgba(0,0,0,0.06);">
                    <p style="font-size:48px !important; font-weight:900 !important; color:#000 !important;
                    margin:0 !important; line-height:1 !important;">{number}</p>
                    <p style="font-size:16px !important; font-weight:800 !important; color:#333 !important;
                    margin:8px 0 0 0 !important; text-transform:uppercase; letter-spacing:1.5px;">{label}</p>
                </div>""",
                unsafe_allow_html=True,
            )
    st.markdown("<br>", unsafe_allow_html=True)


# ==========================================
# MODE: CHAT
# ==========================================
if st.session_state.mode == "chat":
    if st.session_state.chain is None:
        st.markdown(
            """
            <div style="
                background: #ffffff;
                border: 2px solid #bbbbbb;
                border-radius: 14px;
                padding: 56px 48px;
                text-align: center;
                max-width: 800px;
                margin: 36px auto;
                box-shadow: 0 3px 10px rgba(0,0,0,0.06);
            ">
                <p style="font-size: 32px !important; font-weight: 900 !important; color: #000000 !important; margin: 0 0 16px 0 !important; line-height: 1.2 !important;">
                    Upload Your 3GPP Specs to Get Started
                </p>
                <p style="font-size: 20px !important; font-weight: 500 !important; color: #222222 !important; line-height: 1.7 !important; margin: 0 0 36px 0 !important;">
                    Load your documents and ask anything — from KPI definitions
                    to optimization strategies. The AI reads across all your specs
                    and gives answers with source citations.
                </p>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; text-align:left; margin-bottom:36px;">

                    <div style="display:flex; align-items:center; gap:16px; background:#f3f3f3; padding:20px 22px; border-radius:10px; border:2px solid #ddd;">
                        <span style="background:#0055bb; color:#fff; min-width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:18px !important; font-weight:900 !important; flex-shrink:0;">1</span>
                        <span style="font-size:18px !important; font-weight:700 !important; color:#000 !important; line-height:1.4 !important;">Enter your OpenAI API key in the sidebar</span>
                    </div>

                    <div style="display:flex; align-items:center; gap:16px; background:#f3f3f3; padding:20px 22px; border-radius:10px; border:2px solid #ddd;">
                        <span style="background:#0055bb; color:#fff; min-width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:18px !important; font-weight:900 !important; flex-shrink:0;">2</span>
                        <span style="font-size:18px !important; font-weight:700 !important; color:#000 !important; line-height:1.4 !important;">Upload 3GPP PDFs + knowledge base</span>
                    </div>

                    <div style="display:flex; align-items:center; gap:16px; background:#f3f3f3; padding:20px 22px; border-radius:10px; border:2px solid #ddd;">
                        <span style="background:#0055bb; color:#fff; min-width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:18px !important; font-weight:900 !important; flex-shrink:0;">3</span>
                        <span style="font-size:18px !important; font-weight:700 !important; color:#000 !important; line-height:1.4 !important;">Click "Process Documents"</span>
                    </div>

                    <div style="display:flex; align-items:center; gap:16px; background:#f3f3f3; padding:20px 22px; border-radius:10px; border:2px solid #ddd;">
                        <span style="background:#0055bb; color:#fff; min-width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:18px !important; font-weight:900 !important; flex-shrink:0;">4</span>
                        <span style="font-size:18px !important; font-weight:700 !important; color:#000 !important; line-height:1.4 !important;">Start asking questions</span>
                    </div>

                </div>

                <p style="font-size:15px !important; font-weight:900 !important; color:#555 !important; text-transform:uppercase; letter-spacing:1.5px; margin:0 0 16px 0 !important;">
                    Example Questions
                </p>
                <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center;">
                    <span style="background:#d9ecff; border:2px solid #80b3ff; color:#002d6b; font-size:16px !important; padding:12px 20px; border-radius:8px; font-weight:700 !important;">Cell has 4% drop rate — what should I check?</span>
                    <span style="background:#d9ecff; border:2px solid #80b3ff; color:#002d6b; font-size:16px !important; padding:12px 20px; border-radius:8px; font-weight:700 !important;">What parameter controls HO trigger?</span>
                    <span style="background:#d9ecff; border:2px solid #80b3ff; color:#002d6b; font-size:16px !important; padding:12px 20px; border-radius:8px; font-weight:700 !important;">How to reduce RACH failures?</span>
                    <span style="background:#d9ecff; border:2px solid #80b3ff; color:#002d6b; font-size:16px !important; padding:12px 20px; border-radius:8px; font-weight:700 !important;">RRC Setup Success Rate formula?</span>
                </div>
            </div>
            """,
            unsafe_allow_html=True,
        )
    else:
        # Chat history
        for msg in st.session_state.messages:
            with st.chat_message(msg["role"]):
                st.markdown(msg["content"])

        # Chat input
        if prompt := st.chat_input("Describe a network issue or ask a question..."):
            st.session_state.messages.append({"role": "user", "content": prompt})
            with st.chat_message("user"):
                st.markdown(prompt)

            with st.chat_message("assistant"):
                with st.spinner("Analyzing your question..."):
                    response = st.session_state.chain.invoke({"question": prompt})
                    answer = response["answer"]
                    sources = response.get("source_documents", [])
                st.markdown(answer)

                if sources:
                    with st.expander("📚 Sources Referenced"):
                        seen = set()
                        for doc in sources:
                            sf = doc.metadata.get("source_file", "Unknown")
                            pg = doc.metadata.get("page", "—")
                            key = f"{sf}-{pg}"
                            if key not in seen:
                                seen.add(key)
                                st.markdown(f"**{sf}** — page {pg}")

            st.session_state.messages.append({"role": "assistant", "content": answer})


# ==========================================
# MODE: KPI TROUBLESHOOTER
# ==========================================
elif st.session_state.mode == "kpi":
    if st.session_state.chain is None:
        st.warning("⚠️ Upload and process documents first using the sidebar.")
    else:

        def section_header(text):
            st.markdown(
                f'<h3 style="font-size:24px !important; font-weight:900 !important; color:#000 !important; '
                f"border-bottom:4px solid #0055bb; padding-bottom:10px; margin:36px 0 20px 0 !important; "
                f'letter-spacing:0.5px; text-transform:uppercase;">{text}</h3>',
                unsafe_allow_html=True,
            )

        # --- Cell Info ---
        section_header("🏗️ Cell Identification")
        id1, id2 = st.columns(2)
        cell_name = id1.text_input("Cell / Node Name", placeholder="gNB_0023_Sector1")
        cell_band = id2.selectbox(
            "Band",
            [
                "",
                "n71 (600 MHz)",
                "n66 (AWS)",
                "n77 (C-band 3.5 GHz)",
                "n78 (3.5 GHz)",
                "n260 (mmWave)",
                "Other",
            ],
        )

        # --- Accessibility ---
        section_header("📶 Accessibility")
        a1, a2 = st.columns(2)
        rrc_sr = a1.number_input(
            "RRC Setup Success Rate (%)",
            0.0,
            100.0,
            value=None,
            step=0.1,
            placeholder="99.2",
        )
        rach_sr = a2.number_input(
            "RACH Success Rate (%)",
            0.0,
            100.0,
            value=None,
            step=0.1,
            placeholder="98.5",
        )

        # --- Retainability ---
        section_header("📉 Retainability")
        r1, r2 = st.columns(2)
        drop_rate = r1.number_input(
            "Call Drop Rate (%)", 0.0, 100.0, value=None, step=0.1, placeholder="3.5"
        )
        rlf_rate = r2.number_input(
            "Radio Link Failure Rate (%)",
            0.0,
            100.0,
            value=None,
            step=0.1,
            placeholder="2.1",
        )

        # --- Mobility ---
        section_header("🔄 Mobility")
        m1, m2 = st.columns(2)
        ho_sr = m1.number_input(
            "Handover Success Rate (%)",
            0.0,
            100.0,
            value=None,
            step=0.1,
            placeholder="95.3",
        )
        pp_rate = m2.number_input(
            "Ping-Pong HO Rate (%)", 0.0, 100.0, value=None, step=0.1, placeholder="5.2"
        )

        # --- Throughput ---
        section_header("⚡ Throughput")
        t1, t2 = st.columns(2)
        dl_tp = t1.number_input(
            "Avg DL Throughput (Mbps)", 0.0, value=None, step=1.0, placeholder="45.0"
        )
        ul_tp = t2.number_input(
            "Avg UL Throughput (Mbps)", 0.0, value=None, step=1.0, placeholder="8.5"
        )

        # --- Utilization ---
        section_header("📊 Utilization")
        u1, u2 = st.columns(2)
        prb_util = u1.number_input(
            "PRB Utilization (%)", 0.0, 100.0, value=None, step=0.1, placeholder="82.0"
        )
        avg_users = u2.number_input(
            "Avg Connected Users", 0, value=None, step=1, placeholder="150"
        )

        # --- Problem Description ---
        section_header("🔍 Problem Description")
        problem_desc = st.text_area(
            "Describe the issue in detail:",
            placeholder="Example: High drop rate on gNB_0023 Sector 1 during peak hours (5-7 PM). "
            "Drop rate jumped from 1.2% to 4.5% over the past week. Users near the highway report poor signal.",
            height=160,
        )

        st.markdown("<br>", unsafe_allow_html=True)
        analyze_btn = st.button(
            "⚡ ANALYZE & RECOMMEND", use_container_width=True, type="primary"
        )

        if analyze_btn:
            if not problem_desc:
                st.error("⚠️ Describe the problem before analyzing.")
            else:
                kpi_data = {
                    "Cell": cell_name or "Not specified",
                    "Band": cell_band or "Not specified",
                    "RRC Setup SR": f"{rrc_sr}%" if rrc_sr is not None else None,
                    "RACH SR": f"{rach_sr}%" if rach_sr is not None else None,
                    "Call Drop Rate": f"{drop_rate}%"
                    if drop_rate is not None
                    else None,
                    "RLF Rate": f"{rlf_rate}%" if rlf_rate is not None else None,
                    "HO SR": f"{ho_sr}%" if ho_sr is not None else None,
                    "Ping-Pong Rate": f"{pp_rate}%" if pp_rate is not None else None,
                    "DL Throughput": f"{dl_tp} Mbps" if dl_tp is not None else None,
                    "UL Throughput": f"{ul_tp} Mbps" if ul_tp is not None else None,
                    "PRB Util": f"{prb_util}%" if prb_util is not None else None,
                    "Avg Users": str(avg_users) if avg_users is not None else None,
                }
                query = build_kpi_query(
                    {k: v for k, v in kpi_data.items() if v}, problem_desc
                )

                with st.spinner("Analyzing KPIs and generating recommendations..."):
                    response = st.session_state.chain.invoke({"question": query})
                    answer = response["answer"]
                    sources = response.get("source_documents", [])

                st.markdown("---")
                st.markdown(
                    '<h2 style="font-size:32px !important; font-weight:900 !important; color:#000 !important; '
                    'margin:28px 0 20px 0 !important;">📋 Analysis & Recommendations</h2>',
                    unsafe_allow_html=True,
                )
                st.markdown(answer)

                if sources:
                    with st.expander("📚 Sources Referenced"):
                        seen = set()
                        for doc in sources:
                            sf = doc.metadata.get("source_file", "Unknown")
                            pg = doc.metadata.get("page", "—")
                            key = f"{sf}-{pg}"
                            if key not in seen:
                                seen.add(key)
                                st.markdown(f"**{sf}** — page {pg}")


# ==========================================
# FOOTER
# ==========================================
st.markdown(
    """
    <div style="text-align:center; padding:32px 0; margin-top:48px; border-top:3px solid #bbbbbb;">
        <p style="font-size:16px !important; font-weight:700 !important; color:#444 !important;">
            DocChat AI v2.0 &nbsp;|&nbsp; Built by Murat &nbsp;|&nbsp; Powered by LangChain + OpenAI + FAISS
        </p>
    </div>
    """,
    unsafe_allow_html=True,
)
