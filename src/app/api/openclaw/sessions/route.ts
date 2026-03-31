import { NextResponse } from 'next/server'

// Proxy route for OpenClaw sessions API
export async function GET() {
  try {
    const baseUrl = process.env.OPENCLAW_URL ?? 'http://localhost:8080'
    const res = await fetch(`${baseUrl}/sessions`, {
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.OPENCLAW_API_KEY
          ? { Authorization: `Bearer ${process.env.OPENCLAW_API_KEY}` }
          : {}),
      },
      signal: AbortSignal.timeout(5000),
    })

    if (!res.ok) {
      // Return mock data when OpenClaw is unavailable
      return NextResponse.json(getMockResponse())
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch {
    return NextResponse.json(getMockResponse())
  }
}

function getMockResponse() {
  const models = ['claude-opus-4-6', 'claude-sonnet-4-6', 'claude-haiku-4-5-20251001']
  const statuses = ['active', 'active', 'idle', 'active', 'error', 'terminated'] as const
  const now = Date.now()

  const sessions = Array.from({ length: 8 }, (_, i) => ({
    id: `session-${String(i + 1).padStart(3, '0')}`,
    model: models[i % models.length],
    status: statuses[i % statuses.length],
    startedAt: new Date(now - i * 3600000 - Math.random() * 7200000).toISOString(),
    lastActivity: new Date(now - Math.random() * 600000).toISOString(),
    tokensUsed: Math.floor(Math.random() * 50000) + 1000,
    messageCount: Math.floor(Math.random() * 200) + 5,
    tags: i % 2 === 0 ? ['debug', 'research'] : ['production'],
  }))

  return { sessions, total: 8, page: 1, pageSize: 20 }
}
