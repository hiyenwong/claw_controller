'use client'

import { useEffect, useState } from 'react'

export function Header() {
  const [time, setTime] = useState('')

  useEffect(() => {
    const update = () => {
      setTime(new Date().toLocaleTimeString('en-US', { hour12: false }))
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="border-b border-neon-green/20 bg-bg-secondary/50 backdrop-blur-sm px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="animate-glitch cursor-default">
          <h1 className="text-lg font-bold tracking-wider text-neon-green text-glow-green">
            CCC
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-text-dim text-xs">
          <span className="text-neon-green/60">│</span>
          <span>Claw Controller Center</span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs">
        <div className="hidden md:flex items-center gap-2 text-text-dim">
          <span className="text-neon-cyan">●</span>
          <span>SYSTEM ONLINE</span>
        </div>
        <div className="font-mono text-neon-green/80 tabular-nums">
          {time}
        </div>
      </div>
    </header>
  )
}
