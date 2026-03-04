import { useState, useCallback, useRef } from 'react'
import { Menu } from 'lucide-react'
import Sidebar from './components/Sidebar'
import MainContent from './components/MainContent'
import { uploadAndProcess } from './api/client'

export default function App() {
  const [apiKey, setApiKey] = useState('')
  const [showApiKey, setShowApiKey] = useState(false)
  const [files, setFiles] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [isProcessed, setIsProcessed] = useState(false)
  const [processedAt, setProcessedAt] = useState(null)
  const [mode, setMode] = useState('chat')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [docStats, setDocStats] = useState(null)
  const [sessionId, setSessionId] = useState(null)
  const [processError, setProcessError] = useState(null)

  const uploaderRef = useRef(null)

  const handleAddFiles = useCallback((newFiles) => {
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name))
      const unique = Array.from(newFiles).filter((f) => !existingNames.has(f.name))
      return [...prev, ...unique]
    })
  }, [])

  const handleRemoveFile = useCallback((index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleProcess = useCallback(async () => {
    if (files.length === 0 || !apiKey) return
    setIsProcessing(true)
    setProcessError(null)
    try {
      const result = await uploadAndProcess(files, apiKey)
      setSessionId(result.sessionId)
      setDocStats(result.stats)
      setIsProcessed(true)
      setProcessedAt(new Date())
    } catch (err) {
      setProcessError(err.message)
    } finally {
      setIsProcessing(false)
    }
  }, [files, apiKey])

  const scrollToUploader = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(true)
    }
    setTimeout(() => {
      uploaderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      uploaderRef.current?.focus()
    }, 300)
  }

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-50 font-sans antialiased overflow-hidden">
      {/* Mobile hamburger */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 backdrop-blur-sm transition-colors"
        aria-label="Open navigation"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-80 flex-shrink-0
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
        `}
      >
        <Sidebar
          apiKey={apiKey}
          setApiKey={setApiKey}
          showApiKey={showApiKey}
          setShowApiKey={setShowApiKey}
          files={files}
          onAddFiles={handleAddFiles}
          onRemoveFile={handleRemoveFile}
          isProcessing={isProcessing}
          isProcessed={isProcessed}
          processedAt={processedAt}
          onProcess={handleProcess}
          processError={processError}
          mode={mode}
          setMode={setMode}
          onClose={() => setSidebarOpen(false)}
          uploaderRef={uploaderRef}
        />
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <MainContent
          isProcessed={isProcessed}
          docStats={docStats}
          mode={mode}
          sessionId={sessionId}
          onScrollToUploader={scrollToUploader}
        />
      </main>
    </div>
  )
}
