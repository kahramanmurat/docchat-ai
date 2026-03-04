import { useState, useRef, useEffect } from 'react'
import {
  Radio,
  Sparkles,
  BookOpen,
  Quote,
  ArrowRight,
  Send,
  FileText,
  Upload as UploadIcon,
  MousePointerClick,
  MessageSquare,
  BarChart3,
  Layers,
  Activity,
  Search,
  TrendingDown,
  AlertTriangle,
  Loader2,
  ChevronDown,
  BookOpenCheck,
  Hash,
} from 'lucide-react'
import { chat, kpiAnalyze, search } from '../api/client'

export default function MainContent({ isProcessed, docStats, mode, sessionId, onScrollToUploader }) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 py-8 lg:px-10 space-y-6">
          <HeroCard />
          {isProcessed && docStats && <StatsRow stats={docStats} />}
          {mode === 'chat' && (
            isProcessed ? <ChatPanel sessionId={sessionId} /> : <OnboardingCard onScrollToUploader={onScrollToUploader} />
          )}
          {mode === 'kpi' && (
            <KPIPanel sessionId={sessionId} isProcessed={isProcessed} onScrollToUploader={onScrollToUploader} />
          )}
          {mode === 'search' && (
            <SearchPanel sessionId={sessionId} isProcessed={isProcessed} onScrollToUploader={onScrollToUploader} />
          )}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────── HERO ─────────────────────────────── */

function HeroCard() {
  const badges = [
    { label: 'RAG Enabled', icon: Sparkles },
    { label: '3GPP Specs', icon: BookOpen },
    { label: 'Source Citations', icon: Quote },
  ]

  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-gradient-to-br from-zinc-900 via-zinc-900/95 to-zinc-950 p-8 lg:p-10">
      <div className="absolute top-0 right-0 w-72 h-72 bg-blue-600/[0.04] rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-56 h-56 bg-indigo-600/[0.04] rounded-full blur-3xl translate-y-1/2 -translate-x-1/3 pointer-events-none" />
      <div className="relative">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-13 h-13 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/25">
            <Radio className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-zinc-50 tracking-tight">DocChat AI</h1>
        </div>
        <p className="text-lg text-zinc-400 mb-5 max-w-2xl leading-relaxed">
          5G Network Intelligence — Troubleshoot, Optimize, Understand
        </p>
        <div className="flex flex-wrap gap-2">
          {badges.map(({ label, icon: Icon }) => (
            <span key={label} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-zinc-800/70 text-zinc-400 border border-zinc-700/40">
              <Icon className="w-3 h-3 text-zinc-500" />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────── STATS ─────────────────────────────── */

function StatsRow({ stats }) {
  const items = [
    { value: stats.files, label: 'Files Loaded', icon: FileText },
    { value: stats.pages, label: 'Total Pages', icon: Layers },
    { value: stats.chunks, label: 'Knowledge Chunks', icon: BarChart3 },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {items.map(({ value, label, icon: Icon }) => (
        <div key={label} className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-5 text-center hover:bg-zinc-900/60 transition-colors">
          <Icon className="w-5 h-5 text-zinc-600 mx-auto mb-2" />
          <p className="text-3xl font-bold text-zinc-50 tabular-nums">{value}</p>
          <p className="text-[11px] text-zinc-500 uppercase tracking-wider mt-1 font-semibold">{label}</p>
        </div>
      ))}
    </div>
  )
}

/* ─────────────────────────────── ONBOARDING ─────────────────────────────── */

function OnboardingCard({ onScrollToUploader }) {
  const steps = [
    { step: 1, title: 'Upload your documents', description: 'Add 3GPP PDFs, troubleshooting guides (.md), or text files', icon: UploadIcon },
    { step: 2, title: 'Click Process', description: 'The system will embed and index your documents for retrieval', icon: MousePointerClick },
    { step: 3, title: 'Ask questions', description: 'Get expert answers with source citations from your specs', icon: MessageSquare },
  ]

  return (
    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-8 lg:p-10">
      <h2 className="text-2xl font-bold text-zinc-50 mb-2">Upload Your 3GPP Specs to Get Started</h2>
      <p className="text-sm text-zinc-500 mb-8">
        Load your documents and start asking — from KPI definitions to optimization strategies.
      </p>
      <div className="space-y-3 mb-10">
        {steps.map(({ step, title, description, icon: Icon }) => (
          <div key={step} className="flex items-start gap-4 p-4 rounded-xl bg-zinc-950/50 border border-zinc-800/40 hover:border-zinc-700/50 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-blue-400">{step}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-zinc-200">{title}</p>
              <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{description}</p>
            </div>
            <Icon className="w-5 h-5 text-zinc-700/60 flex-shrink-0 mt-0.5" />
          </div>
        ))}
      </div>
      <div className="flex justify-center mb-10">
        <div className="relative w-56 h-36">
          <div className="absolute left-2 top-3 w-16 h-20 rounded-xl bg-zinc-800/50 border border-zinc-700/30 flex items-center justify-center rotate-[-6deg] transition-transform hover:rotate-0">
            <FileText className="w-6 h-6 text-red-400/40" />
          </div>
          <div className="absolute left-[4.5rem] top-1 w-16 h-20 rounded-xl bg-zinc-800/50 border border-zinc-700/30 flex items-center justify-center transition-transform hover:scale-105">
            <FileText className="w-6 h-6 text-blue-400/40" />
          </div>
          <div className="absolute right-2 top-4 w-16 h-20 rounded-xl bg-zinc-800/50 border border-zinc-700/30 flex items-center justify-center rotate-[6deg] transition-transform hover:rotate-0">
            <FileText className="w-6 h-6 text-emerald-400/40" />
          </div>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
            <div className="w-12 h-12 rounded-full bg-blue-600/15 border border-blue-500/25 flex items-center justify-center shadow-lg shadow-blue-600/10">
              <Sparkles className="w-5 h-5 text-blue-400" />
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center">
        <button onClick={onScrollToUploader} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 active:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20">
          Upload your specs to get started
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────────── CHAT PANEL ─────────────────────────────── */

function ChatPanel({ sessionId }) {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const exampleQuestions = [
    'What is RSRP vs RSRQ?',
    'Explain handover failure causes',
    'Define KPI thresholds for VoNR setup',
    'How to reduce RACH failures?',
  ]

  const handleSend = async (text) => {
    const msg = (text || message).trim()
    if (!msg || isLoading) return

    setMessages((prev) => [...prev, { role: 'user', content: msg }])
    setMessage('')
    setIsLoading(true)

    try {
      const response = await chat(msg, sessionId)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.answer,
          sources: response.sources.map((s) => `${s.source_file} — page ${s.page}`),
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.message}`, isError: true },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 flex flex-col min-h-[480px]">
      <div className="flex-1 p-6 overflow-y-auto">
        {messages.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 flex items-center justify-center mb-5">
              <MessageSquare className="w-8 h-8 text-zinc-600" />
            </div>
            <p className="text-sm text-zinc-500 mb-2 font-medium">Ready to help</p>
            <p className="text-xs text-zinc-600 mb-8 max-w-sm">
              Ask a question about your uploaded documents or try one of the examples below.
            </p>
            <div className="flex flex-wrap justify-center gap-2 max-w-xl">
              {exampleQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium bg-zinc-800/50 text-zinc-400 border border-zinc-700/40 hover:bg-zinc-800 hover:text-zinc-300 hover:border-zinc-600 transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-3.5 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : msg.isError
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'bg-zinc-800/50 text-zinc-200 border border-zinc-700/40'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-zinc-700/30">
                      <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1.5 font-bold">Sources</p>
                      {msg.sources.map((src, j) => (
                        <p key={j} className="text-xs text-zinc-500 flex items-center gap-1.5">
                          <FileText className="w-3 h-3" />
                          {src}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-5 py-4 bg-zinc-800/50 border border-zinc-700/40">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-800/60">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend() }}
          className="flex items-center gap-3"
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about your 3GPP specs..."
            disabled={isLoading}
            className="flex-1 px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!message.trim() || isLoading}
            className="p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/20 disabled:shadow-none"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}

/* ─────────────────────────────── KPI PANEL ─────────────────────────────── */

function KPIPanel({ sessionId, isProcessed, onScrollToUploader }) {
  const [formValues, setFormValues] = useState({})
  const [problemDesc, setProblemDesc] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState(null)

  const kpiCategories = [
    {
      title: 'Accessibility',
      icon: Activity,
      fields: [
        { label: 'RRC Setup Success Rate (%)', placeholder: '99.2' },
        { label: 'RACH Success Rate (%)', placeholder: '98.5' },
      ],
    },
    {
      title: 'Retainability',
      icon: TrendingDown,
      fields: [
        { label: 'Call Drop Rate (%)', placeholder: '3.5' },
        { label: 'Radio Link Failure Rate (%)', placeholder: '2.1' },
      ],
    },
    {
      title: 'Mobility',
      icon: ArrowRight,
      fields: [
        { label: 'Handover Success Rate (%)', placeholder: '95.3' },
        { label: 'Ping-Pong HO Rate (%)', placeholder: '5.2' },
      ],
    },
    {
      title: 'Throughput',
      icon: BarChart3,
      fields: [
        { label: 'Avg DL Throughput (Mbps)', placeholder: '45.0' },
        { label: 'Avg UL Throughput (Mbps)', placeholder: '8.5' },
      ],
    },
  ]

  const handleAnalyze = async () => {
    if (!problemDesc.trim()) return
    setIsAnalyzing(true)
    setError(null)
    setAnalysis(null)
    try {
      const kpiData = {}
      for (const [label, val] of Object.entries(formValues)) {
        if (val) kpiData[label] = val
      }
      const response = await kpiAnalyze(kpiData, problemDesc, sessionId)
      setAnalysis(response)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-8 lg:p-10">
      <div className="flex items-center gap-3 mb-2">
        <AlertTriangle className="w-6 h-6 text-amber-400" />
        <h2 className="text-2xl font-bold text-zinc-50">KPI Troubleshooter</h2>
      </div>
      <p className="text-sm text-zinc-500 mb-8">
        Enter current KPI values and describe the problem. The system will analyze thresholds and recommend fixes.
      </p>

      {!isProcessed && (
        <div className="mb-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
          <p className="text-sm text-amber-400 font-medium mb-1">Documents required</p>
          <p className="text-xs text-zinc-400">
            Upload and process your 3GPP specs first to enable AI-powered analysis.{' '}
            <button onClick={onScrollToUploader} className="text-blue-400 hover:text-blue-300 underline underline-offset-2">
              Upload documents
            </button>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {kpiCategories.map(({ title, icon: Icon, fields }) => (
          <div key={title} className="rounded-xl border border-zinc-800/40 bg-zinc-950/40 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Icon className="w-4 h-4 text-zinc-500" />
              <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wide">{title}</h3>
            </div>
            <div className="space-y-3">
              {fields.map(({ label, placeholder }) => (
                <div key={label}>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">{label}</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder={placeholder}
                    value={formValues[label] ?? ''}
                    onChange={(e) => setFormValues((prev) => ({ ...prev, [label]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-zinc-300 mb-2">Problem Description</label>
        <textarea
          rows={4}
          value={problemDesc}
          onChange={(e) => setProblemDesc(e.target.value)}
          placeholder="Example: High drop rate on gNB_0023 Sector 1 during peak hours (5-7 PM). Drop rate jumped from 1.2% to 4.5% over the past week."
          className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all resize-none"
        />
      </div>

      <button
        onClick={handleAnalyze}
        disabled={!problemDesc.trim() || isAnalyzing || !isProcessed}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-500 text-zinc-950 text-sm font-bold hover:bg-amber-400 active:bg-amber-600 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed transition-colors shadow-lg shadow-amber-500/20 disabled:shadow-none"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Activity className="w-4 h-4" />
            Analyze & Recommend
          </>
        )}
      </button>

      {error && (
        <p className="text-sm text-red-400 text-center mt-4">{error}</p>
      )}

      {analysis && (
        <div className="mt-8 rounded-xl border border-zinc-800/40 bg-zinc-950/40 p-6">
          <h3 className="text-lg font-bold text-zinc-50 mb-4">Analysis & Recommendations</h3>
          <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
            {analysis.answer}
          </div>
          {analysis.sources?.length > 0 && (
            <div className="mt-4 pt-4 border-t border-zinc-800/40">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-2 font-bold">Sources</p>
              {analysis.sources.map((s, i) => (
                <p key={i} className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <FileText className="w-3 h-3" />
                  {s.source_file} — page {s.page}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────── SEARCH PANEL ─────────────────────────────── */

function SearchPanel({ sessionId, isProcessed, onScrollToUploader }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [expandedIndex, setExpandedIndex] = useState(null)
  const [error, setError] = useState(null)

  const handleSearch = async () => {
    const q = query.trim()
    if (!q) return

    setIsSearching(true)
    setExpandedIndex(null)
    setResults(null)
    setError(null)
    try {
      const response = await search(q, sessionId)
      setResults(
        response.results.map((doc, i) => ({
          title: `${doc.metadata.source_file || 'Unknown'} — Result ${i + 1}`,
          spec: doc.metadata.source_file || 'Unknown',
          section: '',
          page: doc.metadata.page ?? '—',
          snippet: doc.content.length > 200 ? doc.content.substring(0, 200) + '...' : doc.content,
          detail: doc.content,
        }))
      )
    } catch (err) {
      setError(err.message)
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index)
  }

  return (
    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-8 lg:p-10">
      <div className="flex items-center gap-3 mb-2">
        <Search className="w-6 h-6 text-indigo-400" />
        <h2 className="text-2xl font-bold text-zinc-50">3GPP Spec Search</h2>
      </div>
      <p className="text-sm text-zinc-500 mb-8">
        Search across all uploaded 3GPP specifications for specific topics, parameters, or procedures.
      </p>

      {!isProcessed && (
        <div className="mb-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
          <p className="text-sm text-amber-400 font-medium mb-1">Documents required</p>
          <p className="text-xs text-zinc-400">
            Upload and process your 3GPP specs first to enable search.{' '}
            <button onClick={onScrollToUploader} className="text-blue-400 hover:text-blue-300 underline underline-offset-2">
              Upload documents
            </button>
          </p>
        </div>
      )}

      <form
        onSubmit={(e) => { e.preventDefault(); handleSearch() }}
        className="flex gap-3 mb-8"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for parameters, procedures, KPIs..."
          className="flex-1 px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40 transition-all"
        />
        <button
          type="submit"
          disabled={!query.trim() || isSearching || !isProcessed}
          className="px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-600/20 disabled:shadow-none"
          aria-label="Search"
        >
          {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </button>
      </form>

      {isSearching && (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 text-indigo-400 mx-auto mb-4 animate-spin" />
          <p className="text-sm text-zinc-500">Searching across your specs...</p>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-400 text-center py-4">{error}</p>
      )}

      {!isSearching && results === null && !error && (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
          <p className="text-sm text-zinc-500">Enter a search term to find relevant sections across your specs</p>
        </div>
      )}

      {!isSearching && results && results.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-4">
            {results.length} results found
          </p>
          {results.map((result, i) => {
            const isExpanded = expandedIndex === i
            return (
              <div
                key={i}
                className={`rounded-xl border bg-zinc-950/40 transition-all duration-200 ${
                  isExpanded ? 'border-indigo-500/30 ring-1 ring-indigo-500/10' : 'border-zinc-800/40 hover:border-zinc-700/50'
                }`}
              >
                <button
                  onClick={() => toggleExpand(i)}
                  className="w-full text-left p-5 flex items-start gap-4 cursor-pointer"
                  aria-expanded={isExpanded}
                >
                  <div className={`mt-0.5 p-2 rounded-lg flex-shrink-0 ${isExpanded ? 'bg-indigo-500/15 text-indigo-400' : 'bg-zinc-800/60 text-zinc-500'}`}>
                    <BookOpenCheck className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-semibold ${isExpanded ? 'text-indigo-300' : 'text-zinc-200'}`}>
                      {result.title}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className="text-xs text-zinc-500 flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {result.spec}
                      </span>
                      {result.section && (
                        <span className="text-xs text-zinc-600 flex items-center gap-1">
                          <Hash className="w-3 h-3" />
                          {result.section}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                        Page {result.page}
                      </span>
                    </div>
                    {!isExpanded && (
                      <p className="text-xs text-zinc-500 mt-2 line-clamp-1">{result.snippet}</p>
                    )}
                  </div>
                  <ChevronDown className={`w-4 h-4 text-zinc-500 flex-shrink-0 mt-1 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-indigo-400' : ''}`} />
                </button>
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-zinc-800/40">
                    <div className="pt-4 pl-12">
                      <div className="rounded-lg bg-zinc-900/80 border border-zinc-800/50 p-5">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-3">Full Content</p>
                        <pre className="text-sm text-zinc-300 whitespace-pre-wrap font-sans leading-relaxed">{result.detail}</pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {!isSearching && results && results.length === 0 && !error && (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
          <p className="text-sm text-zinc-500">No results found. Try a different search term.</p>
        </div>
      )}
    </div>
  )
}
