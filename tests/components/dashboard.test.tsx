import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SessionList } from '@/components/dashboard/session-list'
import { TerminalFeed } from '@/components/dashboard/terminal-feed'
import type { Session } from '@/types'

const mockSessions: Session[] = [
  {
    id: 'session-001',
    model: 'claude-opus-4-6',
    status: 'active',
    startedAt: '2026-03-31T10:00:00Z',
    lastActivity: '2026-03-31T12:00:00Z',
    tokensUsed: 25000,
    messageCount: 150,
    tags: ['research', 'debug'],
  },
  {
    id: 'session-002',
    model: 'claude-sonnet-4-6',
    status: 'idle',
    startedAt: '2026-03-31T08:00:00Z',
    lastActivity: '2026-03-31T11:30:00Z',
    tokensUsed: 12000,
    messageCount: 80,
    tags: ['production'],
  },
  {
    id: 'session-003',
    model: 'claude-haiku-4-5-20251001',
    status: 'error',
    startedAt: '2026-03-31T09:00:00Z',
    lastActivity: '2026-03-31T09:15:00Z',
    tokensUsed: 500,
    messageCount: 3,
  },
]

describe('SessionList', () => {
  it('should render all sessions', () => {
    render(<SessionList sessions={mockSessions} />)
    expect(screen.getByText('session-001')).toBeInTheDocument()
    expect(screen.getByText('session-002')).toBeInTheDocument()
    expect(screen.getByText('session-003')).toBeInTheDocument()
  })

  it('should display model names', () => {
    render(<SessionList sessions={mockSessions} />)
    expect(screen.getByText('claude-opus-4-6')).toBeInTheDocument()
    expect(screen.getByText('claude-sonnet-4-6')).toBeInTheDocument()
    expect(screen.getByText('claude-haiku-4-5-20251001')).toBeInTheDocument()
  })

  it('should display status indicators', () => {
    render(<SessionList sessions={mockSessions} />)
    expect(screen.getByText('ACTIVE')).toBeInTheDocument()
    expect(screen.getByText('IDLE')).toBeInTheDocument()
    expect(screen.getByText('ERROR')).toBeInTheDocument()
  })

  it('should display token counts in correct format', () => {
    render(<SessionList sessions={mockSessions} />)
    // Text contains emoji prefix, use getAllByText with regex
    expect(screen.getAllByText(/25\.0k/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/12\.0k/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/500/).length).toBeGreaterThan(0)
  })

  it('should display message counts', () => {
    render(<SessionList sessions={mockSessions} />)
    expect(screen.getAllByText(/150/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/80/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/3/).length).toBeGreaterThan(0)
  })

  it('should display duration in HH:MM format', () => {
    render(<SessionList sessions={mockSessions} />)
    const durationElements = screen.getAllByText(/\d{2}:\d{2}/)
    expect(durationElements.length).toBeGreaterThan(0)
  })

  it('should display tags when present', () => {
    render(<SessionList sessions={mockSessions} />)
    expect(screen.getByText('research')).toBeInTheDocument()
    expect(screen.getByText('debug')).toBeInTheDocument()
    expect(screen.getByText('production')).toBeInTheDocument()
  })

  it('should show empty state when no sessions', () => {
    render(<SessionList sessions={[]} />)
    expect(screen.getByText('No active sessions detected...')).toBeInTheDocument()
  })

  it('should have hover effect class on session cards', () => {
    render(<SessionList sessions={mockSessions} />)
    const cards = document.querySelectorAll('.hover\\:border-neon-green\\/30')
    expect(cards.length).toBe(3)
  })

  it('should show session ID in dim text', () => {
    render(<SessionList sessions={mockSessions} />)
    const idEl = screen.getByText('session-001')
    expect(idEl.className).toContain('text-text-dim')
  })
})

describe('TerminalFeed', () => {
  it('should render log entries', () => {
    render(<TerminalFeed sessions={mockSessions} />)
    expect(screen.getByText(/CCC v0\.1\.0 initialized/)).toBeInTheDocument()
  })

  it('should show active session count in logs', () => {
    render(<TerminalFeed sessions={mockSessions} />)
    expect(screen.getByText(/1 active sessions detected/)).toBeInTheDocument()
  })

  it('should log error for errored sessions', () => {
    render(<TerminalFeed sessions={mockSessions} />)
    expect(screen.getByText(/SESSION session-003: error detected/)).toBeInTheDocument()
  })

  it('should show knowledge graph connection status', () => {
    render(<TerminalFeed sessions={mockSessions} />)
    expect(screen.getByText(/Connected to knowledge graph/)).toBeInTheDocument()
  })

  it('should show polling log', () => {
    render(<TerminalFeed sessions={mockSessions} />)
    expect(screen.getByText(/Polling OpenClaw API/)).toBeInTheDocument()
  })

  it('should work with empty sessions array', () => {
    render(<TerminalFeed sessions={[]} />)
    expect(screen.getByText(/CCC v0\.1\.0 initialized/)).toBeInTheDocument()
  })
})
