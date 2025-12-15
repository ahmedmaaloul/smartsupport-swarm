import { useEffect, useRef } from 'react'

export default function TerminalLog({ logs }) {
    const bottomRef = useRef(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [logs])

    return (
        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-2 custom-scrollbar">
            {logs.map((log, i) => (
                <div key={i} className={`flex gap-2 animate-fade-in ${getColor(log.type, log.content)}`}>
                    <span className="opacity-30">[{log.timestamp}]</span>
                    <span className="flex-1 break-words">{log.content}</span>
                </div>
            ))}
            <div ref={bottomRef} />
        </div>
    )
}

function getColor(type, content) {
    if (type === 'error') return 'text-red-500'
    if (type === 'success') return 'text-green-400'
    if (type === 'system') return 'text-cyan-500'

    // Agent specific colors based on content string match
    if (content.includes('Trieur') || content.includes('Triage')) return 'text-yellow-400'
    if (content.includes('Enquêteur') || content.includes('Ops')) return 'text-blue-400'
    if (content.includes('Rédacteur') || content.includes('Writer')) return 'text-purple-400'

    return 'text-zinc-400'
}
