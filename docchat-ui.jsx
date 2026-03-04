import { useState, useRef, useCallback, useEffect } from "react";
import {
  Eye, EyeOff, Upload, X, FileText, Zap, ChevronRight, Search, Send,
  Radio, Activity, MessageSquare, BookOpen, Shield, Quote, Menu, XCircle,
  Signal, Cpu, Database, Check, ExternalLink, Loader2, Clock, Trash2,
  HelpCircle, BarChart3, FileUp, Sparkles, ArrowRight, Globe
} from "lucide-react";

// ─── State Machine ──────────────────────────────────────────
const STATES = { EMPTY: "empty", PROCESSING: "processing", READY: "ready" };

// ─── Main App ───────────────────────────────────────────────
export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [files, setFiles] = useState([]);
  const [mode, setMode] = useState("chat");
  const [appState, setAppState] = useState(STATES.EMPTY);
  const [processedAt, setProcessedAt] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);
  const chatRef = useRef(null);

  const handleFiles = useCallback((newFiles) => {
    const valid = Array.from(newFiles).filter(f =>
      [".pdf",".md",".txt"].some(ext => f.name.toLowerCase().endsWith(ext))
    );
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name));
      return [...prev, ...valid.filter(f => !names.has(f.name))];
    });
  }, []);

  const removeFile = (name) => setFiles(prev => prev.filter(f => f.name !== name));

  const processDocuments = () => {
    setAppState(STATES.PROCESSING);
    setTimeout(() => {
      setAppState(STATES.READY);
      setProcessedAt(new Date().toLocaleTimeString());
    }, 2800);
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages(prev => [...prev,
      { role: "user", text: chatInput },
      { role: "assistant", text: getMockResponse(chatInput), sources: ["TS 28.552 v18.10.0 — §6.3.2", "5G Troubleshooting KB — p.12"] }
    ]);
    setChatInput("");
    setTimeout(() => chatRef.current?.scrollTo({ top: 99999, behavior: "smooth" }), 100);
  };

  const exampleQuestions = [
    "What is RSRP vs RSRQ?",
    "Explain handover failure causes",
    "Define KPI thresholds for VoNR",
    "Cell has 4% drop rate — what to check?",
  ];

  return (
    <div className="min-h-screen bg-[#0a0c10] text-gray-100" style={{ fontFamily: "'Manrope', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=Sora:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e2330; border-radius: 3px; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes pulse-ring { 0% { transform: scale(0.9); opacity: 0.6; } 50% { transform: scale(1.05); opacity: 1; } 100% { transform: scale(0.9); opacity: 0.6; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        .fade-up { animation: fadeUp 0.45s ease-out both; }
        .fade-up-1 { animation-delay: 0.05s; }
        .fade-up-2 { animation-delay: 0.1s; }
        .fade-up-3 { animation-delay: 0.15s; }
        .fade-up-4 { animation-delay: 0.2s; }
        .shimmer { background: linear-gradient(90deg, transparent, rgba(56,189,248,0.08), transparent); background-size: 200% 100%; animation: shimmer 2s infinite; }
        .float-slow { animation: float 6s ease-in-out infinite; }
        .glass { background: rgba(255,255,255,0.03); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.06); }
        .glass-strong { background: rgba(255,255,255,0.05); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.08); }
        input:focus, textarea:focus { outline: none; box-shadow: 0 0 0 2px rgba(56,189,248,0.3); }
      `}</style>

      {/* Ambient BG */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full" style={{ background: "radial-gradient(circle, rgba(56,189,248,0.06) 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)" }} />
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 px-4 py-3 flex items-center justify-between glass-strong">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Signal className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight" style={{ fontFamily: "Sora" }}>DocChat AI</span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-white/5 transition-colors" aria-label="Toggle sidebar">
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Overlay */}
      {sidebarOpen && <div className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />}

      {/* ─── SIDEBAR ─── */}
      <aside className={`fixed top-0 left-0 bottom-0 z-50 w-[320px] transition-transform duration-300 ease-out lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="h-full flex flex-col overflow-y-auto" style={{ background: "linear-gradient(180deg, #0f1218 0%, #0d0f14 100%)", borderRight: "1px solid rgba(255,255,255,0.06)" }}>

          {/* Logo */}
          <div className="px-6 pt-6 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Signal className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight leading-none" style={{ fontFamily: "Sora" }}>DocChat AI</h1>
                <p className="text-[11px] text-gray-500 font-medium tracking-wider uppercase mt-0.5">5G Intelligence</p>
              </div>
            </div>
          </div>

          <div className="px-6 mb-1"><div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" /></div>

          {/* SETTINGS */}
          <div className="px-6 py-5 fade-up fade-up-1">
            <SectionLabel icon={<Shield className="w-3.5 h-3.5" />} text="Settings" />
            <label className="block text-xs font-semibold text-gray-400 mb-2 mt-4">OpenAI API Key</label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-gray-200 placeholder-gray-600 pr-10 transition-all hover:border-white/12 focus:border-cyan-500/40"
                aria-label="OpenAI API Key"
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/5 text-gray-500 transition-colors"
                aria-label={showKey ? "Hide API key" : "Show API key"}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">Used to answer questions from your uploaded specs.</p>
            <button className="inline-flex items-center gap-1 text-[11px] text-cyan-500/70 hover:text-cyan-400 mt-1.5 transition-colors">
              <HelpCircle className="w-3 h-3" /> How to get an API key
              <ExternalLink className="w-2.5 h-2.5" />
            </button>
          </div>

          <div className="px-6"><div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" /></div>

          {/* DOCUMENTS */}
          <div className="px-6 py-5 fade-up fade-up-2">
            <SectionLabel icon={<Database className="w-3.5 h-3.5" />} text="Documents" />
            <p className="text-[12px] text-gray-500 mt-3 leading-relaxed">Upload 3GPP specs (.pdf) and the troubleshooting knowledge base (.md)</p>

            {/* Dropzone */}
            <div
              className={`relative mt-3 rounded-xl border-2 border-dashed transition-all cursor-pointer group ${
                dragOver ? "border-cyan-400/50 bg-cyan-400/[0.04]" : "border-white/[0.08] hover:border-white/[0.15] bg-white/[0.02]"
              }`}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
              onClick={() => fileRef.current?.click()}
              role="button"
              tabIndex={0}
              aria-label="Upload files"
              onKeyDown={e => e.key === "Enter" && fileRef.current?.click()}
            >
              <input ref={fileRef} type="file" multiple accept=".pdf,.md,.txt" className="hidden" onChange={e => handleFiles(e.target.files)} />
              <div className="px-4 py-5 flex flex-col items-center text-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 transition-colors ${dragOver ? "bg-cyan-500/20" : "bg-white/[0.04] group-hover:bg-white/[0.06]"}`}>
                  <FileUp className={`w-5 h-5 ${dragOver ? "text-cyan-400" : "text-gray-500"}`} />
                </div>
                <p className="text-xs font-semibold text-gray-300">Drag & drop files here</p>
                <p className="text-[11px] text-gray-600 mt-1">PDF, MD, TXT · Max 200MB each</p>
              </div>
            </div>

            {/* File list */}
            {files.length > 0 && (
              <div className="mt-3 space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {files.map(f => (
                  <div key={f.name} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.05] group/file">
                    <FileText className="w-4 h-4 text-cyan-500/60 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-300 truncate">{f.name}</p>
                      <p className="text-[10px] text-gray-600">{(f.size / 1024).toFixed(0)} KB</p>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); removeFile(f.name); }} className="p-1 rounded-md hover:bg-red-500/10 text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover/file:opacity-100" aria-label={`Remove ${f.name}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Process button */}
            <button
              onClick={processDocuments}
              disabled={files.length === 0 || appState === STATES.PROCESSING}
              className={`w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                files.length === 0
                  ? "bg-white/[0.04] text-gray-600 cursor-not-allowed"
                  : appState === STATES.PROCESSING
                  ? "bg-cyan-500/20 text-cyan-300 cursor-wait"
                  : appState === STATES.READY
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/20"
                  : "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 hover:brightness-110 active:scale-[0.98]"
              }`}
            >
              {appState === STATES.PROCESSING ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
              ) : appState === STATES.READY ? (
                <><Check className="w-4 h-4" /> Processed ✓</>
              ) : (
                <><Zap className="w-4 h-4" /> Process Documents</>
              )}
            </button>
            {processedAt && <p className="text-[10px] text-gray-600 text-center mt-1.5">Completed at {processedAt}</p>}
          </div>

          <div className="px-6"><div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" /></div>

          {/* MODE */}
          <div className="px-6 py-5 fade-up fade-up-3">
            <SectionLabel icon={<Radio className="w-3.5 h-3.5" />} text="Mode" />
            <div className="mt-4 space-y-2" role="radiogroup" aria-label="Application mode">
              <ModeOption
                selected={mode === "chat"}
                onClick={() => setMode("chat")}
                icon={<MessageSquare className="w-4 h-4" />}
                title="Chat with Docs"
                desc="Ask questions, get cited answers"
              />
              <ModeOption
                selected={mode === "kpi"}
                onClick={() => setMode("kpi")}
                icon={<BarChart3 className="w-4 h-4" />}
                title="KPI Troubleshooter"
                desc="Analyze cell KPIs, get fix recommendations"
              />
              <ModeOption
                selected={mode === "search"}
                onClick={() => setMode("search")}
                icon={<Search className="w-4 h-4" />}
                title="3GPP Spec Search"
                desc="Search across specifications directly"
              />
            </div>
          </div>

          {/* Sidebar footer */}
          <div className="mt-auto px-6 py-4">
            <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent mb-4" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center">
                <Cpu className="w-3.5 h-3.5 text-cyan-400/60" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-500">Built by Murat</p>
                <p className="text-[10px] text-gray-600">AI + Data Engineering</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ─── MAIN CONTENT ─── */}
      <main className="lg:ml-[320px] min-h-screen pt-16 lg:pt-0">
        <div className="max-w-5xl mx-auto px-5 py-8 lg:px-10 lg:py-10">

          {/* Hero Card */}
          <div className="fade-up fade-up-1">
            <div className="relative overflow-hidden rounded-2xl glass-strong p-8 lg:p-10">
              {/* Decorative */}
              <div className="absolute top-0 right-0 w-64 h-64 pointer-events-none" style={{ background: "radial-gradient(circle at top right, rgba(56,189,248,0.08) 0%, transparent 60%)" }} />
              <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)" }} />

              <div className="relative">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-xl shadow-cyan-500/25 flex-shrink-0 float-slow">
                    <Signal className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-none" style={{ fontFamily: "Sora" }}>
                      DocChat AI
                    </h2>
                    <p className="text-gray-400 text-base lg:text-lg mt-1.5 font-medium">
                      5G Network Intelligence — Troubleshoot, Optimize, Understand
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  <Badge icon={<Sparkles className="w-3 h-3" />} text="RAG Enabled" color="cyan" />
                  <Badge icon={<BookOpen className="w-3 h-3" />} text="3GPP Specs" color="indigo" />
                  <Badge icon={<Quote className="w-3 h-3" />} text="Source Citations" color="emerald" />
                  <Badge icon={<Globe className="w-3 h-3" />} text="GPT-4o Mini" color="amber" />
                </div>
              </div>
            </div>
          </div>

          {/* Stats Row (when ready) */}
          {appState === STATES.READY && (
            <div className="grid grid-cols-3 gap-3 mt-5 fade-up">
              <StatCard number="3" label="Files Loaded" icon={<FileText className="w-4 h-4" />} />
              <StatCard number="847" label="Total Pages" icon={<BookOpen className="w-4 h-4" />} />
              <StatCard number="2,431" label="Knowledge Chunks" icon={<Database className="w-4 h-4" />} />
            </div>
          )}

          {/* Main Content Area */}
          <div className="mt-6 fade-up fade-up-2">
            {appState === STATES.EMPTY || appState === STATES.PROCESSING ? (
              /* ── Onboarding ── */
              <div className="relative rounded-2xl glass overflow-hidden">
                <div className="shimmer absolute inset-0 rounded-2xl pointer-events-none" />
                <div className="relative px-8 py-14 lg:px-16 lg:py-20 text-center">

                  {/* Icon composition */}
                  <div className="flex justify-center mb-8">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/10 flex items-center justify-center float-slow">
                        <FileText className="w-9 h-9 text-cyan-400/50" />
                      </div>
                      <div className="absolute -top-2 -right-3 w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/15 to-violet-600/15 border border-indigo-500/10 flex items-center justify-center" style={{ animation: "float 6s ease-in-out infinite", animationDelay: "0.5s" }}>
                        <Search className="w-3.5 h-3.5 text-indigo-400/50" />
                      </div>
                      <div className="absolute -bottom-1 -left-3 w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-600/15 border border-emerald-500/10 flex items-center justify-center" style={{ animation: "float 6s ease-in-out infinite", animationDelay: "1s" }}>
                        <Zap className="w-3.5 h-3.5 text-emerald-400/50" />
                      </div>
                    </div>
                  </div>

                  <h3 className="text-2xl lg:text-3xl font-extrabold tracking-tight mb-3" style={{ fontFamily: "Sora" }}>
                    {appState === STATES.PROCESSING ? "Processing Your Documents…" : "Upload Your 3GPP Specs to Get Started"}
                  </h3>
                  <p className="text-gray-400 text-base max-w-lg mx-auto leading-relaxed mb-10">
                    {appState === STATES.PROCESSING
                      ? "Embedding and indexing your documents. This usually takes a few seconds."
                      : "Load your specifications, process them, then ask anything — get expert answers with source citations."}
                  </p>

                  {appState === STATES.PROCESSING ? (
                    <div className="flex justify-center">
                      <div className="flex items-center gap-3 px-6 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/15">
                        <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                        <span className="text-sm font-semibold text-cyan-300">Embedding & indexing…</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="max-w-md mx-auto grid gap-3 text-left mb-10">
                        <StepRow num="1" text="Upload your 3GPP PDFs and knowledge base files" />
                        <StepRow num="2" text="Click Process Documents to embed and index" />
                        <StepRow num="3" text="Ask questions and receive answers with citations" />
                      </div>

                      <button
                        onClick={() => { setSidebarOpen(true); }}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 hover:brightness-110 transition-all active:scale-[0.98]"
                      >
                        <Upload className="w-4 h-4" /> Upload your specs to get started
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* ── Chat Interface ── */
              <div className="rounded-2xl glass overflow-hidden flex flex-col" style={{ height: "520px" }}>

                {/* Chat header */}
                <div className="px-6 py-4 flex items-center justify-between border-b border-white/[0.06]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" style={{ animation: "pulse-ring 2s ease-in-out infinite" }} />
                    <span className="text-sm font-bold text-gray-300" style={{ fontFamily: "Sora" }}>
                      {mode === "chat" ? "Chat with Docs" : mode === "kpi" ? "KPI Troubleshooter" : "Spec Search"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
                    <Clock className="w-3 h-3" /> Ready · 3 files indexed
                  </div>
                </div>

                {/* Messages */}
                <div ref={chatRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                        <MessageSquare className="w-6 h-6 text-gray-600" />
                      </div>
                      <p className="text-gray-500 text-sm font-medium mb-6">Ask a question about your specifications</p>
                      <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                        {exampleQuestions.map(q => (
                          <button
                            key={q}
                            onClick={() => { setChatInput(q); }}
                            className="px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs font-medium text-gray-400 hover:text-cyan-300 hover:border-cyan-500/20 hover:bg-cyan-500/[0.04] transition-all"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    messages.map((m, i) => (
                      <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[80%] ${m.role === "user"
                          ? "bg-gradient-to-r from-cyan-500/15 to-blue-600/15 border border-cyan-500/15 rounded-2xl rounded-br-md px-4 py-3"
                          : "bg-white/[0.03] border border-white/[0.06] rounded-2xl rounded-bl-md px-4 py-3"
                        }`}>
                          <p className="text-sm text-gray-200 leading-relaxed">{m.text}</p>
                          {m.sources && (
                            <div className="mt-3 pt-2.5 border-t border-white/[0.06]">
                              <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider mb-1.5">Sources</p>
                              {m.sources.map((s, j) => (
                                <div key={j} className="flex items-center gap-1.5 text-[11px] text-cyan-400/70 mt-1">
                                  <BookOpen className="w-3 h-3 flex-shrink-0" />
                                  <span>{s}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Input */}
                <div className="px-6 pb-5 pt-2">
                  <div className="relative flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-1 transition-all focus-within:border-cyan-500/30 focus-within:bg-white/[0.05]">
                    <input
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && sendMessage()}
                      placeholder="Ask a question about your 5G specs…"
                      className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-600 py-2.5 border-none outline-none"
                      aria-label="Chat message input"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!chatInput.trim()}
                      className={`p-2 rounded-lg transition-all ${chatInput.trim()
                        ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:brightness-110"
                        : "bg-white/[0.04] text-gray-600 cursor-not-allowed"
                      }`}
                      aria-label="Send message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sources Panel (when ready and has messages) */}
          {appState === STATES.READY && messages.length > 0 && (
            <div className="mt-5 rounded-2xl glass p-6 fade-up">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-4 h-4 text-cyan-400/60" />
                <h4 className="text-sm font-bold text-gray-300" style={{ fontFamily: "Sora" }}>Referenced Sources</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {["TS 28.552 v18.10.0 — Performance Measurements", "TS 28.554 v16.7.0 — End-to-End KPIs", "5G Troubleshooting KB — Optimization Guide", "TS 38.300 — NR Overall Description"].map((s, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-cyan-500/15 transition-colors group cursor-pointer">
                    <FileText className="w-4 h-4 text-cyan-500/40 group-hover:text-cyan-400/60 flex-shrink-0 transition-colors" />
                    <p className="text-xs font-medium text-gray-400 group-hover:text-gray-300 transition-colors">{s}</p>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-10 mb-4 text-center">
            <p className="text-[11px] text-gray-600 font-medium">
              DocChat AI v2.0 · Powered by LangChain + OpenAI + FAISS · Built by Murat
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}


// ─── Sub-Components ──────────────────────────────────────────

function SectionLabel({ icon, text }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-cyan-400/50">{icon}</span>
      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">{text}</span>
    </div>
  );
}

function ModeOption({ selected, onClick, icon, title, desc }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-start gap-3 px-3.5 py-3 rounded-xl text-left transition-all ${
        selected
          ? "bg-cyan-500/10 border border-cyan-500/20"
          : "bg-white/[0.02] border border-white/[0.04] hover:border-white/[0.1] hover:bg-white/[0.04]"
      }`}
      role="radio"
      aria-checked={selected}
    >
      <div className={`mt-0.5 ${selected ? "text-cyan-400" : "text-gray-500"}`}>{icon}</div>
      <div>
        <p className={`text-xs font-bold ${selected ? "text-cyan-300" : "text-gray-300"}`}>{title}</p>
        <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{desc}</p>
      </div>
      {selected && (
        <div className="ml-auto mt-0.5">
          <div className="w-2 h-2 rounded-full bg-cyan-400" />
        </div>
      )}
    </button>
  );
}

function Badge({ icon, text, color }) {
  const colors = {
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/15",
    indigo: "bg-indigo-500/10 text-indigo-300 border-indigo-500/15",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/15",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/15",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border ${colors[color]}`}>
      {icon} {text}
    </span>
  );
}

function StatCard({ number, label, icon }) {
  return (
    <div className="glass rounded-xl p-5 text-center hover:border-cyan-500/15 transition-colors">
      <div className="flex justify-center mb-2 text-cyan-400/40">{icon}</div>
      <p className="text-2xl font-extrabold text-gray-100" style={{ fontFamily: "Sora" }}>{number}</p>
      <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mt-1">{label}</p>
    </div>
  );
}

function StepRow({ num, text }) {
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 text-xs font-bold text-white shadow-lg shadow-cyan-500/15">
        {num}
      </div>
      <p className="text-sm font-medium text-gray-300">{text}</p>
    </div>
  );
}

function getMockResponse(q) {
  const lower = q.toLowerCase();
  if (lower.includes("rsrp") || lower.includes("rsrq")) {
    return "RSRP (Reference Signal Received Power) measures the power of the reference signal across the entire bandwidth, indicating overall signal strength. RSRQ (Reference Signal Received Quality) is the ratio of RSRP to the total received power, accounting for interference. Per TS 38.215, RSRP ranges from -140 to -44 dBm, while RSRQ ranges from -19.5 to -3 dB. Use RSRP for coverage decisions and RSRQ for quality assessment in loaded cells.";
  }
  if (lower.includes("handover") || lower.includes("ho")) {
    return "Handover failures are typically caused by: 1) Too-late HO: UE leaves source cell coverage before HO completes — reduce a3-Offset (e.g., 3dB → 2dB) and timeToTrigger (640ms → 320ms). 2) Too-early HO: UE returns to source cell after HO — increase a3-Offset. 3) HO to wrong cell: Occurs in complex RF environments — adjust cellIndividualOffset per neighbor. Per TS 38.331, monitor RLF reports and HO statistics to classify failure types.";
  }
  if (lower.includes("kpi") || lower.includes("vonr") || lower.includes("threshold")) {
    return "Key KPI thresholds for VoNR per TS 28.554: RRC Setup SR > 99%, Call Drop Rate < 1%, E-RAB Setup SR > 99.5%, CSFB Rate < 2%, VoNR MOS > 3.5, Jitter < 30ms, Packet Loss < 1%. If any KPI degrades beyond these thresholds, investigate RRC configuration, bearer setup parameters, and radio conditions first.";
  }
  if (lower.includes("drop rate") || lower.includes("drop")) {
    return "A 4% drop rate is critical (target < 2%). Prioritized checks: P1) Handover failures — verify HO SR > 98%, check a3-Offset and timeToTrigger settings. P2) Radio Link Failures — check SINR, increase RLF timer (t310 from 1000ms to 2000ms). P3) Resource congestion — if PRB utilization > 85%, consider load balancing via CIO adjustments. P4) Hardware — check VSWR alarms and antenna system. Start with drive test data to localize the problem area.";
  }
  return "Based on the uploaded specifications, I've analyzed your query. The relevant 3GPP standards indicate specific parameters and thresholds that apply to this scenario. I recommend reviewing the detailed KPI definitions in TS 28.552 and cross-referencing with the troubleshooting procedures in the knowledge base for actionable next steps.";
}
