import type { OpenClawConfig, Session, SessionListResponse } from '@/types'

const DEFAULT_CONFIG: OpenClawConfig = {
  baseUrl: process.env.NEXT_PUBLIC_OPENCLAW_URL ?? 'http://localhost:8080',
  pollInterval: 5000,
}

let config: OpenClawConfig = { ...DEFAULT_CONFIG }

export function setOpenClawConfig(newConfig: Partial<OpenClawConfig>): void {
  config = { ...config, ...newConfig }
}

export function getOpenClawConfig(): OpenClawConfig {
  return config
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${config.baseUrl}${path}`
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
  }

  const res = await fetch(url, {
    ...options,
    headers: { ...headers, ...(options?.headers as Record<string, string>) },
  })

  if (!res.ok) {
    throw new Error(`OpenClaw API error: ${res.status} ${res.statusText}`)
  }

  return res.json() as Promise<T>
}

export async function fetchSessions(
  page = 1,
  pageSize = 20,
): Promise<SessionListResponse> {
  return request<SessionListResponse>(
    `/sessions?page=${page}&pageSize=${pageSize}`,
  )
}

export async function fetchSession(id: string): Promise<Session> {
  return request<Session>(`/sessions/${id}`)
}

// Mock data for development when OpenClaw is unavailable
export function getMockSessions(): Session[] {
  const models = ['claude-opus-4-6', 'claude-sonnet-4-6', 'claude-haiku-4-5-20251001']
  const statuses: Session['status'][] = ['active', 'active', 'idle', 'active', 'error', 'terminated']
  const now = Date.now()

  return Array.from({ length: 8 }, (_, i) => ({
    id: `session-${String(i + 1).padStart(3, '0')}`,
    model: models[i % models.length],
    status: statuses[i % statuses.length],
    startedAt: new Date(now - (i * 3600000 + Math.random() * 7200000)).toISOString(),
    lastActivity: new Date(now - Math.random() * 600000).toISOString(),
    tokensUsed: Math.floor(Math.random() * 50000) + 1000,
    messageCount: Math.floor(Math.random() * 200) + 5,
    tags: i % 2 === 0 ? ['debug', 'research'] : ['production'],
  }))
}
