# Sessions Domain Design

## Overview
Monitor OpenClaw sessions in real-time. Display session status, metrics, and activity.

## Data Model
```typescript
interface Session {
  id: string
  model: string
  status: 'active' | 'idle' | 'terminated' | 'error'
  startedAt: string
  lastActivity: string
  tokensUsed: number
  messageCount: number
  tags?: string[]
}
```

## API Endpoints (OpenClaw)
- `GET /sessions` - List all sessions
- `GET /sessions/:id` - Get session detail
- `GET /sessions/:id/messages` - Session message history

## API Routes (Next.js)
- `GET /api/openclaw/sessions` - Proxy to OpenClaw
- `GET /api/openclaw/sessions/[id]` - Proxy session detail

## UI Components
- `SessionList` - Table of all sessions with status indicators
- `SessionCard` - Individual session summary
- `SessionMetrics` - Token usage, message count charts
- `StatusIndicator` - Animated status dot (green=active, amber=idle, red=error)

## Quality Gates
- [ ] Mock data fallback when API unavailable
- [ ] Polling interval configurable (default 5s)
- [ ] Error boundary around session panel
