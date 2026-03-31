'use client'

interface TerminalLine {
  timestamp: string
  message: string
  type?: 'info' | 'warn' | 'error' | 'success'
}

interface TerminalLogProps {
  lines: TerminalLine[]
  className?: string
}

const typeColors = {
  info: 'text-neon-cyan',
  warn: 'text-neon-amber',
  error: 'text-neon-red',
  success: 'text-neon-green',
}

export function TerminalLog({ lines, className = '' }: TerminalLogProps) {
  return (
    <div className={`font-mono text-xs space-y-0.5 overflow-y-auto ${className}`}>
      {lines.map((line, i) => (
        <div key={i} className="flex gap-2 opacity-90 hover:opacity-100 transition-opacity">
          <span className="text-text-dim shrink-0">
            {line.timestamp}
          </span>
          <span className={typeColors[line.type ?? 'info']}>
            {'>'}
          </span>
          <span className={line.type ? typeColors[line.type] : 'text-text-primary'}>
            {line.message}
          </span>
        </div>
      ))}
      <div className="flex gap-2">
        <span className="text-text-dim">{new Date().toLocaleTimeString('en-US', { hour12: false })}</span>
        <span className="text-neon-green animate-neon-pulse">{'>'}</span>
        <span className="cursor-blink" />
      </div>
    </div>
  )
}
