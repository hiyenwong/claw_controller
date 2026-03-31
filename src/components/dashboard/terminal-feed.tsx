'use client'

import { useEffect, useState } from 'react'
import type { Session } from '@/types'
import { TerminalLog } from '@/components/ui/terminal-log'

interface TerminalFeedProps {
  sessions: Session[]
}

interface LogEntry {
  timestamp: string
  message: string
  type: 'info' | 'warn' | 'error' | 'success'
}

export function TerminalFeed({ sessions }: TerminalFeedProps) {
  const [logs, setLogs] = useState<LogEntry[]>([])

  useEffect(() => {
    const now = new Date()
    const ts = now.toLocaleTimeString('en-US', { hour12: false })

    const entries: LogEntry[] = [
      { timestamp: ts, message: 'CCC v0.1.0 initialized', type: 'success' },
      { timestamp: ts, message: `Connected to knowledge graph [${sessions.length > 0 ? 'OK' : 'MOCK'}]`, type: 'info' },
      { timestamp: ts, message: `Polling OpenClaw API...`, type: 'info' },
      {
        timestamp: ts,
        message: `${sessions.filter((s) => s.status === 'active').length} active sessions detected`,
        type: sessions.some((s) => s.status === 'active') ? 'success' : 'warn',
      },
    ]

    sessions.forEach((s) => {
      const sessionTs = new Date(s.lastActivity).toLocaleTimeString('en-US', { hour12: false })
      if (s.status === 'error') {
        entries.push({ timestamp: sessionTs, message: `SESSION ${s.id}: error detected`, type: 'error' })
      } else if (s.status === 'active') {
        entries.push({ timestamp: sessionTs, message: `SESSION ${s.id}: active [${s.model}]`, type: 'info' })
      }
    })

    setLogs(entries)
  }, [sessions])

  return (
    <TerminalLog
      lines={logs}
      className="max-h-40 overflow-y-auto"
    />
  )
}
