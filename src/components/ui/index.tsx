'use client'

interface PanelProps {
  title: string
  children: React.ReactNode
  className?: string
  variant?: 'green' | 'cyan' | 'pink'
}

const variantStyles = {
  green: {
    border: 'border-neon-green/30',
    shadow: 'shadow-[0_0_10px_rgba(0,255,65,0.1)]',
    title: 'text-neon-green text-glow-green',
  },
  cyan: {
    border: 'border-neon-cyan/30',
    shadow: 'shadow-[0_0_10px_rgba(0,240,255,0.1)]',
    title: 'text-neon-cyan text-glow-cyan',
  },
  pink: {
    border: 'border-neon-pink/30',
    shadow: 'shadow-[0_0_10px_rgba(255,0,128,0.1)]',
    title: 'text-neon-pink text-glow-pink',
  },
}

export function Panel({ title, children, className = '', variant = 'green' }: PanelProps) {
  const style = variantStyles[variant]
  return (
    <div className={`border ${style.border} ${style.shadow} bg-bg-secondary/80 backdrop-blur-sm rounded-sm ${className}`}>
      <div className={`px-3 py-2 border-b ${style.border} flex items-center gap-2`}>
        <span className="text-text-dim text-xs">▸</span>
        <h2 className={`text-xs font-bold tracking-widest uppercase ${style.title}`}>
          {title}
        </h2>
      </div>
      <div className="p-3">
        {children}
      </div>
    </div>
  )
}
