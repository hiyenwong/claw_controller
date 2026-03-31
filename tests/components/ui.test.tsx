import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Panel } from '@/components/ui'
import { TerminalLog } from '@/components/ui/terminal-log'
import { StatusIndicator } from '@/components/ui/status-indicator'

describe('Panel', () => {
  it('should render title text', () => {
    render(<Panel title="Test Panel">Content</Panel>)
    expect(screen.getByText('Test Panel')).toBeInTheDocument()
  })

  it('should render children', () => {
    render(<Panel title="Panel"><p>Inner content</p></Panel>)
    expect(screen.getByText('Inner content')).toBeInTheDocument()
  })

  it('should apply green variant by default', () => {
    render(<Panel title="P">X</Panel>)
    const titleEl = screen.getByText('P')
    expect(titleEl.className).toContain('neon-green')
  })

  it('should apply cyan variant', () => {
    render(<Panel title="P" variant="cyan">X</Panel>)
    const titleEl = screen.getByText('P')
    expect(titleEl.className).toContain('neon-cyan')
  })

  it('should apply pink variant', () => {
    render(<Panel title="P" variant="pink">X</Panel>)
    const titleEl = screen.getByText('P')
    expect(titleEl.className).toContain('neon-pink')
  })

  it('should apply custom className', () => {
    render(<Panel title="P" className="custom-class">X</Panel>)
    const panel = screen.getByText('P').closest('div')
    expect(panel?.parentElement?.className).toContain('custom-class')
  })
})

describe('TerminalLog', () => {
  const mockLines = [
    { timestamp: '12:00:00', message: 'System initialized', type: 'success' as const },
    { timestamp: '12:00:01', message: 'Warning: high load', type: 'warn' as const },
    { timestamp: '12:00:02', message: 'Connection error', type: 'error' as const },
    { timestamp: '12:00:03', message: 'Fetching data', type: 'info' as const },
  ]

  it('should render all log lines', () => {
    render(<TerminalLog lines={mockLines} />)
    expect(screen.getByText('System initialized')).toBeInTheDocument()
    expect(screen.getByText('Warning: high load')).toBeInTheDocument()
    expect(screen.getByText('Connection error')).toBeInTheDocument()
    expect(screen.getByText('Fetching data')).toBeInTheDocument()
  })

  it('should show timestamps', () => {
    render(<TerminalLog lines={mockLines} />)
    expect(screen.getByText('12:00:00')).toBeInTheDocument()
    expect(screen.getByText('12:00:02')).toBeInTheDocument()
  })

  it('should show blinking cursor', () => {
    const { container } = render(<TerminalLog lines={[]} />)
    expect(container.querySelector('.cursor-blink')).toBeInTheDocument()
  })
})

describe('StatusIndicator', () => {
  it('should render status dot', () => {
    render(<StatusIndicator status="active" />)
    const dot = document.querySelector('.rounded-full')
    expect(dot).toBeInTheDocument()
  })

  it('should render label by default', () => {
    render(<StatusIndicator status="active" />)
    expect(screen.getByText('ACTIVE')).toBeInTheDocument()
  })

  it('should hide label when showLabel is false', () => {
    render(<StatusIndicator status="active" showLabel={false} />)
    expect(screen.queryByText('ACTIVE')).not.toBeInTheDocument()
  })

  it.each([
    ['active', 'ACTIVE'],
    ['idle', 'IDLE'],
    ['terminated', 'TERM'],
    ['error', 'ERROR'],
  ])('should render correct label for status %s', (status, label) => {
    render(<StatusIndicator status={status as 'active' | 'idle' | 'terminated' | 'error'} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
