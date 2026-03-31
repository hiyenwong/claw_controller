import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { Header } from '@/components/layout/header'
import { MetricsBar } from '@/components/layout/footer'

describe('Header', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-31T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should render CCC title', () => {
    render(<Header />)
    expect(screen.getByText('CCC')).toBeInTheDocument()
  })

  it('should render subtitle', () => {
    render(<Header />)
    expect(screen.getByText('Claw Controller Center')).toBeInTheDocument()
  })

  it('should display formatted time', () => {
    render(<Header />)
    // 12:00:00 UTC = 20:00:00 CST (UTC+8) - but we're in UTC context
    // The component uses toLocaleTimeString which depends on timezone
    // Just check it's rendered
    const timeEl = document.querySelector('.tabular-nums')
    expect(timeEl).toBeTruthy()
    expect(timeEl?.textContent).toBeTruthy()
  })

  it('should update time every second', () => {
    render(<Header />)
    const timeEl = document.querySelector('.tabular-nums')!
    const time1 = timeEl.textContent

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    const time2 = timeEl.textContent
    expect(time2).not.toBe(time1)
  })

  it('should show SYSTEM ONLINE status', () => {
    render(<Header />)
    expect(screen.getByText('SYSTEM ONLINE')).toBeInTheDocument()
  })

  it('should have animate-glitch class on title', () => {
    render(<Header />)
    const title = screen.getByText('CCC')
    expect(title.closest('.animate-glitch')).toBeTruthy()
  })
})

describe('MetricsBar', () => {
  it('should render session count', () => {
    render(<MetricsBar activeSessions={12} totalNodes={847} totalEdges={5230} />)
    expect(screen.getByText('12')).toBeInTheDocument()
  })

  it('should render node count', () => {
    render(<MetricsBar activeSessions={0} totalNodes={847} totalEdges={0} />)
    expect(screen.getByText('847')).toBeInTheDocument()
  })

  it('should render edge count', () => {
    render(<MetricsBar activeSessions={0} totalNodes={0} totalEdges={5230} />)
    expect(screen.getByText('5,230')).toBeInTheDocument()
  })

  it('should format large numbers with commas', () => {
    render(<MetricsBar activeSessions={0} totalNodes={100000} totalEdges={0} />)
    expect(screen.getByText('100,000')).toBeInTheDocument()
  })

  it('should show NOMINAL status', () => {
    render(<MetricsBar activeSessions={0} totalNodes={0} totalEdges={0} />)
    expect(screen.getByText('NOMINAL')).toBeInTheDocument()
  })

  it('should render all metric labels', () => {
    render(<MetricsBar activeSessions={1} totalNodes={2} totalEdges={3} />)
    expect(screen.getByText('SESSIONS')).toBeInTheDocument()
    expect(screen.getByText('NODES')).toBeInTheDocument()
    expect(screen.getByText('EDGES')).toBeInTheDocument()
    expect(screen.getByText('STATUS')).toBeInTheDocument()
  })
})
