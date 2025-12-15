import { Activity } from 'lucide-react'

export default function AgentCard({ name, role, icon, isActive, color, gradient }) {
    return (
        <div className={`p-4 rounded-xl border transition-all duration-500 flex items-center justify-between group
            ${isActive
                ? `bg-gradient-to-r ${gradient} border-${color.split('-')[1]}-500/30 shadow-lg translate-x-1`
                : 'bg-white/5 border-white/5 opacity-60 hover:opacity-100 hover:bg-white/10'
            }`}>
            <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg bg-black/40 ${color} shadow-sm ring-1 ring-inset ring-white/5`}>{icon}</div>
                <div>
                    <h3 className={`font-medium text-sm ${isActive ? 'text-white' : 'text-zinc-400'} group-hover:text-white transition-colors`}>{name}</h3>
                    <p className="text-[10px] text-zinc-500 font-medium tracking-wide uppercase">{role}</p>
                </div>
            </div>

            {isActive && (
                <div className="flex items-center gap-2">
                    <Activity size={14} className={`${color} animate-pulse`} />
                </div>
            )}
        </div>
    )
}
