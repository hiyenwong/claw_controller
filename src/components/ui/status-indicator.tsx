'use client'

import type { SessionStatus } from '@/types'

interface StatusIndicatorProps {
  status: SessionStatus
  label?: string
  showLabel?: boolean
}

const statusConfig: Record<SessionStatus, { color: string; label: string }> = {
  active: { color: 'bg-neon-green', label: 'ACTIVE' },
  idle: { color: 'bg-neon-amber', label: 'IDLE' },
  terminated: { color: 'bg-text-dim', label: 'TERM' },
  error: { color: 'bg-neon-red', label: 'ERROR' },
}

export function StatusIndicator({ status, showLabel = true }: StatusIndicatorProps) {
  const config = statusConfig[status]
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2 h-2 rounded-full ${config.color} ${status === 'active' ? 'animate-neon-pulse' : ''} shadow-[0_0_6px_currentColor]`} />
      {showLabel && (
        <span className={`text-[10px] tracking-wider font-bold ${config.color.replace('bg-', 'text-')}`}>
          {config.label}
        </span>
      )}
    </div>
  )
}
