import { useState, useEffect, useRef } from 'react'
import { Terminal, Send, Activity, ShieldCheck, Database, PenTool } from 'lucide-react'
import AgentCard from './components/AgentCard'
import TerminalLog from './components/TerminalLog'

function App() {
  const [status, setStatus] = useState('offline') // offline, idle, running, completed
  const [logs, setLogs] = useState([])
  const [result, setResult] = useState('')
  const [message, setMessage] = useState("Bonjour, je suis furieux, ma commande CMD123 n'est toujours pas arrivée !")
  const [activeAgent, setActiveAgent] = useState(null)
  const ws = useRef(null)

  useEffect(() => {
    connectWebSocket()
    return () => { if (ws.current) ws.current.close() }
  }, [])

  const connectWebSocket = () => {
    // Determine protocol: if https -> wss
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    // For local dev, API is on 8000
    const host = window.location.hostname === 'localhost' ? 'localhost:8000' : window.location.host

    ws.current = new WebSocket(`${protocol}//${host}/ws`)

    ws.current.onopen = () => {
      addLog({ type: 'system', content: 'Locked and Loaded. Connection established.' })
      setStatus('idle')
    }

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data)
      handleMessage(data)
    }

    ws.current.onclose = () => {
      addLog({ type: 'error', content: 'Connection lost. Retrying...' })
      setStatus('offline')
      setTimeout(connectWebSocket, 3000)
    }
  }

  const handleMessage = (data) => {
    if (data.type === 'log') {
      addLog(data)
      // Parse active agent from content
      if (data.content.includes('Trieur')) setActiveAgent('triage')
      if (data.content.includes('Enquêteur')) setActiveAgent('ops')
      if (data.content.includes('Rédacteur')) setActiveAgent('writer')
    } else if (data.type === 'result') {
      setResult(data.content)
      setStatus('completed')
      addLog({ type: 'success', content: 'Mission Complete.' })
      setActiveAgent(null)
    } else if (data.type === 'status') {
      // Optional: more granular status updates
    }
  }

  const addLog = (log) => {
    setLogs(prev => [...prev, { ...log, timestamp: new Date().toLocaleTimeString() }])
  }

  const startSwarm = () => {
    if (status !== 'idle' && status !== 'completed') return

    setLogs([])
    setResult('')
    setStatus('running')
    setActiveAgent(null)

    ws.current.send(JSON.stringify({ action: 'start', message: message }))
    addLog({ type: 'system', content: 'Swarm Activated. Initiating standard protocol...' })
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 p-8 flex flex-col font-sans selection:bg-cyan-500/30">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-zinc-900/0 to-zinc-950/0 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex justify-between items-center mb-10">
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full shadow-[0_0_10px] transition-colors duration-500
                ${status === 'offline' ? 'bg-red-500 shadow-red-500/50' : 'bg-emerald-400 shadow-emerald-400/50 animate-pulse'}`}
          />
          <h1 className="text-3xl font-light tracking-tight text-white/90">
            SmartSupport <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">Swarm</span>
          </h1>
        </div>
        <div className="bg-zinc-900/50 backdrop-blur-md border border-white/5 px-4 py-2 rounded-full text-xs font-medium text-zinc-400 uppercase tracking-widest flex items-center gap-2">
          <Activity size={12} className={status === 'running' ? 'text-cyan-400 animate-spin-slow' : 'text-zinc-600'} />
          System Status: <span className="text-zinc-200">{status}</span>
        </div>
      </header>

      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-[1600px] mx-auto w-full">

        {/* Left Panel: Inputs & Agents */}
        <div className="lg:col-span-1 flex flex-col gap-8">
          <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 p-6 rounded-2xl shadow-xl ring-1 ring-white/5">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Send size={14} /> Incoming Ticket
            </h2>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-black/40 border border-white/10 p-4 rounded-xl text-sm text-zinc-300 placeholder-zinc-700 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 focus:outline-none transition-all duration-300 h-40 resize-none leading-relaxed"
              disabled={status === 'running'}
              placeholder="Paste customer message here..."
            />
            <button
              onClick={startSwarm}
              disabled={status === 'running' || status === 'offline'}
              className={`mt-4 w-full py-4 rounded-xl font-medium tracking-wide transition-all duration-300 flex items-center justify-center gap-2
                        ${status === 'running'
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5'
                  : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white shadow-lg shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98]'
                }`}
            >
              {status === 'running' ? (
                <>Processing<span className="animate-pulse">...</span></>
              ) : (
                'Initialize Agents'
              )}
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">Active Agents</h2>
            <div className="space-y-3">
              <AgentCard
                name="Triage Agent"
                role="Sentiment Engine"
                icon={<ShieldCheck size={18} />}
                isActive={activeAgent === 'triage'}
                color="text-amber-400"
                gradient="from-amber-500/20 to-amber-500/5"
              />
              <AgentCard
                name="Ops Researcher"
                role="Database Access"
                icon={<Database size={18} />}
                isActive={activeAgent === 'ops'}
                color="text-cyan-400"
                gradient="from-cyan-500/20 to-cyan-500/5"
              />
              <AgentCard
                name="Writer Agent"
                role="Communications"
                icon={<PenTool size={18} />}
                isActive={activeAgent === 'writer'}
                color="text-rose-400"
                gradient="from-rose-500/20 to-rose-500/5"
              />
            </div>
          </div>
        </div>

        {/* Center Panel: Logs */}
        <div className="lg:col-span-2 flex flex-col h-[700px] lg:h-auto">
          <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex-1 flex flex-col overflow-hidden ring-1 ring-white/5">
            <div className="bg-white/5 p-3 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-zinc-500" />
                <span className="text-xs font-medium text-zinc-400">Live Execution Log</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
              </div>
            </div>
            <TerminalLog logs={logs} />
          </div>
        </div>

        {/* Right Panel: Output */}
        <div className="lg:col-span-1 flex flex-col h-[400px] lg:h-auto">
          <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-2xl p-6 h-full flex flex-col shadow-xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-green-500/5 to-transparent opacity-0 transition-opacity duration-1000"
              style={{ opacity: result ? 1 : 0 }} />

            <div className="mb-4 relative z-10 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-emerald-500 uppercase tracking-wider flex items-center gap-2">
                <Activity size={14} /> Final Response
              </h2>
              {result && <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">READY</span>}
            </div>

            <div className="relative z-10 flex-1 overflow-auto custom-scrollbar">
              {result ? (
                <div className="whitespace-pre-wrap text-sm text-zinc-200 leading-7 font-light animate-fade-in pb-4">
                  {result}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-700 gap-3">
                  <Activity size={32} className="opacity-20" />
                  <p className="text-sm font-light italic">Waiting for agent consensus...</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default App
