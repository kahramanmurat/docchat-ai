import { useRef, useState, useCallback } from 'react'
import {
  X,
  Eye,
  EyeOff,
  Upload,
  FileText,
  File,
  Trash2,
  MessageSquare,
  Activity,
  Search,
  Settings,
  FolderOpen,
  Zap,
  CheckCircle2,
  Loader2,
  ExternalLink,
  Radio,
} from 'lucide-react'

export default function Sidebar({
  apiKey,
  setApiKey,
  showApiKey,
  setShowApiKey,
  files,
  onAddFiles,
  onRemoveFile,
  isProcessing,
  isProcessed,
  processedAt,
  onProcess,
  processError,
  mode,
  setMode,
  onClose,
  uploaderRef,
}) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setIsDragging(false)
      const droppedFiles = Array.from(e.dataTransfer.files).filter(
        (f) => f.name.endsWith('.pdf') || f.name.endsWith('.md') || f.name.endsWith('.txt')
      )
      if (droppedFiles.length) onAddFiles(droppedFiles)
    },
    [onAddFiles]
  )

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleFileChange = (e) => {
    if (e.target.files.length) {
      onAddFiles(Array.from(e.target.files))
      e.target.value = ''
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const formatTime = (date) => {
    return date?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const modes = [
    {
      id: 'chat',
      label: 'Chat with Docs',
      description: 'Ask questions about your uploaded documents',
      icon: MessageSquare,
    },
    {
      id: 'kpi',
      label: 'KPI Troubleshooter',
      description: 'Analyze network KPIs and get recommendations',
      icon: Activity,
    },
    {
      id: 'search',
      label: '3GPP Spec Search',
      description: 'Search across 3GPP specifications',
      icon: Search,
    },
  ]

  return (
    <div className="h-full flex flex-col bg-zinc-900/80 border-r border-zinc-800/60 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-zinc-800/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
            <Radio className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-zinc-50 tracking-tight">DocChat AI</h1>
            <p className="text-[11px] text-zinc-500 font-medium">5G Intelligence</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {/* ── SETTINGS ── */}
        <section>
          <SectionHeader icon={Settings} label="Settings" />
          <div>
            <label htmlFor="api-key" className="block text-sm font-medium text-zinc-300 mb-1.5">
              OpenAI API Key
            </label>
            <div className="relative">
              <input
                id="api-key"
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-3 py-2.5 pr-10 text-sm bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/40 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-300 transition-colors"
                aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="mt-2 text-xs text-zinc-500 leading-relaxed">
              Used to answer questions from your uploaded specs.
            </p>
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              How to get an API key <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </section>

        <Divider />

        {/* ── DOCUMENTS ── */}
        <section ref={uploaderRef} tabIndex={-1} className="outline-none">
          <SectionHeader icon={FolderOpen} label="Documents" />
          <p className="text-xs text-zinc-400 mb-3 leading-relaxed">
            Upload 3GPP specs (.pdf) and troubleshooting knowledge base (.md)
          </p>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
            className={`
              relative cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all duration-200
              ${
                isDragging
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-zinc-700/70 hover:border-zinc-600 bg-zinc-950/50 hover:bg-zinc-900/50'
              }
            `}
            role="button"
            tabIndex={0}
            aria-label="Upload files by clicking or dragging"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.md,.txt"
              onChange={handleFileChange}
              className="hidden"
              aria-hidden="true"
            />
            <Upload className={`w-8 h-8 mx-auto mb-2 ${isDragging ? 'text-blue-400' : 'text-zinc-600'}`} />
            <p className="text-sm text-zinc-400">
              <span className="text-blue-400 font-medium">Click to upload</span> or drag & drop
            </p>
            <p className="text-[11px] text-zinc-600 mt-1">PDF, MD, TXT — Limit 200MB per file</p>
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div className="mt-3 space-y-1.5 max-h-48 overflow-y-auto">
              {files.map((file, i) => (
                <div
                  key={`${file.name}-${i}`}
                  className="flex items-center gap-2.5 px-3 py-2 bg-zinc-950/60 rounded-lg border border-zinc-800/50 group hover:border-zinc-700/60 transition-colors"
                >
                  {file.name.endsWith('.pdf') ? (
                    <FileText className="w-4 h-4 text-red-400/80 flex-shrink-0" />
                  ) : (
                    <File className="w-4 h-4 text-blue-400/80 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-zinc-300 truncate font-medium">{file.name}</p>
                    <p className="text-[10px] text-zinc-600">{formatSize(file.size)}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemoveFile(i)
                    }}
                    className="p-1 rounded text-zinc-600 hover:text-red-400 hover:bg-zinc-800 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label={`Remove ${file.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Process button */}
          <button
            onClick={onProcess}
            disabled={files.length === 0 || isProcessing || !apiKey}
            className={`
              mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
              ${
                files.length === 0 || isProcessing || !apiKey
                  ? 'bg-zinc-800/80 text-zinc-600 cursor-not-allowed'
                  : isProcessed
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/20'
                    : 'bg-blue-600 text-white hover:bg-blue-500 active:bg-blue-700 shadow-lg shadow-blue-600/20'
              }
            `}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : isProcessed ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Processed
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Process Documents
              </>
            )}
          </button>
          {!apiKey && files.length > 0 && (
            <p className="text-[10px] text-amber-400/80 text-center mt-1.5">
              Enter your API key above to process
            </p>
          )}
          {processError && (
            <p className="text-[10px] text-red-400 text-center mt-1.5">
              {processError}
            </p>
          )}
          {isProcessed && processedAt && (
            <p className="text-[10px] text-zinc-600 text-center mt-1.5">
              Last processed at {formatTime(processedAt)}
            </p>
          )}
        </section>

        <Divider />

        {/* ── MODE ── */}
        <section>
          <SectionHeader icon={Zap} label="Mode" />
          <div className="space-y-2" role="radiogroup" aria-label="Select mode">
            {modes.map(({ id, label, description, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { setMode(id); onClose() }}
                role="radio"
                aria-checked={mode === id}
                className={`
                  w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all duration-200
                  ${
                    mode === id
                      ? 'bg-blue-600/10 border border-blue-500/30 ring-1 ring-blue-500/20'
                      : 'bg-zinc-950/30 border border-zinc-800/50 hover:bg-zinc-800/40 hover:border-zinc-700/60'
                  }
                `}
              >
                <div
                  className={`mt-0.5 p-1.5 rounded-lg ${
                    mode === id ? 'bg-blue-600/20 text-blue-400' : 'bg-zinc-800 text-zinc-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className={`text-sm font-medium ${mode === id ? 'text-blue-300' : 'text-zinc-300'}`}>
                    {label}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">{description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-800/60">
        <p className="text-xs text-zinc-600 text-center">
          Built by <span className="text-zinc-400 font-medium">Murat</span>
        </p>
        <p className="text-[10px] text-zinc-700 text-center mt-0.5">AI + Data Engineering</p>
      </div>
    </div>
  )
}

function SectionHeader({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon className="w-3.5 h-3.5 text-zinc-500" />
      <h2 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{label}</h2>
    </div>
  )
}

function Divider() {
  return <div className="h-px bg-zinc-800/60" />
}
