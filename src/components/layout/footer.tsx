'use client'

interface MetricsBarProps {
  activeSessions: number
  totalNodes: number
  totalEdges: number
}

export function MetricsBar({ activeSessions, totalNodes, totalEdges }: MetricsBarProps) {
  const metrics = [
    { label: 'SESSIONS', value: activeSessions, color: 'text-neon-green' },
    { label: 'NODES', value: totalNodes, color: 'text-neon-cyan' },
    { label: 'EDGES', value: totalEdges, color: 'text-neon-pink' },
    { label: 'STATUS', value: 'NOMINAL', color: 'text-neon-green' },
  ]

  return (
    <footer className="border-t border-neon-green/20 bg-bg-secondary/50 backdrop-blur-sm px-4 py-1.5">
      <div className="flex items-center gap-6 overflow-x-auto">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center gap-2 text-xs whitespace-nowrap">
            <span className="text-text-dim tracking-wider">{m.label}</span>
            <span className={`font-bold tabular-nums ${m.color}`}>
              {typeof m.value === 'number' ? m.value.toLocaleString() : m.value}
            </span>
          </div>
        ))}
      </div>
    </footer>
  )
}
