'use client'

import type { Session } from '@/types'
import { StatusIndicator } from '@/components/ui/status-indicator'

interface SessionListProps {
  sessions: Session[]
}

function formatDuration(startedAt: string): string {
  const diff = Date.now() - new Date(startedAt).getTime()
  const hours = Math.floor(diff / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function formatTokens(tokens: number): string {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`
  return String(tokens)
}

export function SessionList({ sessions }: SessionListProps) {
  return (
    <div className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-320px)]">
      {sessions.map((session) => (
        <div
          key={session.id}
          className="border border-bg-tertiary hover:border-neon-green/30 bg-bg-primary/50 p-2 rounded-sm transition-colors group cursor-default"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-text-dim font-mono group-hover:text-neon-green/60 transition-colors">
              {session.id}
            </span>
            <StatusIndicator status={session.status} />
          </div>
          <div className="text-xs text-text-primary mb-1 truncate">
            {session.model}
          </div>
          <div className="flex items-center gap-3 text-[10px] text-text-dim">
            <span>⏱ {formatDuration(session.startedAt)}</span>
            <span>📝 {session.messageCount}</span>
            <span>⚡ {formatTokens(session.tokensUsed)}</span>
          </div>
          {session.tags && session.tags.length > 0 && (
            <div className="flex gap-1 mt-1.5">
              {session.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[9px] px-1.5 py-0.5 bg-neon-cyan/10 text-neon-cyan/70 border border-neon-cyan/20 rounded-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
      {sessions.length === 0 && (
        <div className="text-text-dim text-xs text-center py-8">
          No active sessions detected...
        </div>
      )}
    </div>
  )
}
