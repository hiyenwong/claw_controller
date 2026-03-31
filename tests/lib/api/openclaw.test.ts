import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

// Set env before importing module
process.env.NEXT_PUBLIC_OPENCLAW_URL = 'http://localhost:9999'
process.env.OPENCLAW_API_KEY = 'test-key'

const { fetchSessions, fetchSession, setOpenClawConfig, getOpenClawConfig, getMockSessions } = await import('@/lib/api/openclaw')

describe('lib/api/openclaw', () => {
  beforeAll(() => {
    setOpenClawConfig({ baseUrl: 'http://localhost:9999', apiKey: 'test-key' })
  })

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('fetchSessions', () => {
    it('should fetch sessions with correct URL and auth headers', async () => {
      const mockResponse = {
        sessions: [
          { id: 's1', model: 'test-model', status: 'active', startedAt: '2026-01-01', lastActivity: '2026-01-01', tokensUsed: 100, messageCount: 5 },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await fetchSessions()
      expect(mockFetch).toHaveBeenCalledTimes(1)
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:9999/sessions?page=1&pageSize=20',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer test-key',
          }),
        }),
      )
      expect(result.sessions).toHaveLength(1)
      expect(result.sessions[0].id).toBe('s1')
    })

    it('should pass page and pageSize params', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ sessions: [], total: 0, page: 2, pageSize: 50 }),
      })

      await fetchSessions(2, 50)
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:9999/sessions?page=2&pageSize=50',
        expect.any(Object),
      )
    })

    it('should throw on non-ok response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      })

      await expect(fetchSessions()).rejects.toThrow('OpenClaw API error: 500')
    })

    it('should throw with 404 status', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      })

      await expect(fetchSessions()).rejects.toThrow('OpenClaw API error: 404')
    })

    it('should not send auth header when no API key is configured', async () => {
      setOpenClawConfig({ baseUrl: 'http://test:8080', apiKey: undefined })
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ sessions: [], total: 0, page: 1, pageSize: 20 }),
      })

      await fetchSessions()
      const calledHeaders = mockFetch.mock.calls[0][1].headers
      expect(calledHeaders).not.toHaveProperty('Authorization')

      // Restore
      setOpenClawConfig({ baseUrl: 'http://localhost:9999', apiKey: 'test-key' })
    })
  })

  describe('fetchSession', () => {
    it('should fetch a single session by id', async () => {
      const mockSession = { id: 's-42', model: 'opus', status: 'idle', startedAt: '2026-01-01', lastActivity: '2026-01-02', tokensUsed: 500, messageCount: 20 }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockSession),
      })

      const result = await fetchSession('s-42')
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:9999/sessions/s-42',
        expect.any(Object),
      )
      expect(result.id).toBe('s-42')
    })

    it('should throw when single session fetch fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      })

      await expect(fetchSession('nonexistent')).rejects.toThrow()
    })
  })

  describe('setOpenClawConfig / getOpenClawConfig', () => {
    it('should merge partial config with defaults', () => {
      setOpenClawConfig({ baseUrl: 'http://custom:3000' })
      const config = getOpenClawConfig()
      expect(config.baseUrl).toBe('http://custom:3000')
      expect(config.pollInterval).toBe(5000) // default preserved
    })

    it('should override all fields', () => {
      setOpenClawConfig({ baseUrl: 'http://a', apiKey: 'key', pollInterval: 1000 })
      const config = getOpenClawConfig()
      expect(config).toEqual({ baseUrl: 'http://a', apiKey: 'key', pollInterval: 1000 })
    })

    it('should preserve apiKey when only changing baseUrl', () => {
      setOpenClawConfig({ baseUrl: 'http://localhost:9999', apiKey: 'test-key', pollInterval: 5000 })
      setOpenClawConfig({ baseUrl: 'http://new:3000' })
      const config = getOpenClawConfig()
      expect(config.apiKey).toBe('test-key')
      expect(config.baseUrl).toBe('http://new:3000')
    })
  })

  describe('getMockSessions', () => {
    it('should return 8 mock sessions', () => {
      const sessions = getMockSessions()
      expect(sessions).toHaveLength(8)
    })

    it('should have valid status values', () => {
      const sessions = getMockSessions()
      const validStatuses = ['active', 'idle', 'terminated', 'error']
      for (const s of sessions) {
        expect(validStatuses).toContain(s.status)
      }
    })

    it('should have unique IDs', () => {
      const sessions = getMockSessions()
      const ids = sessions.map((s) => s.id)
      expect(new Set(ids).size).toBe(ids.length)
    })

    it('should have required fields on each session', () => {
      const sessions = getMockSessions()
      for (const s of sessions) {
        expect(s.id).toMatch(/^session-\d{3}$/)
        expect(s.model).toBeTruthy()
        expect(s.startedAt).toBeTruthy()
        expect(s.lastActivity).toBeTruthy()
        expect(typeof s.tokensUsed).toBe('number')
        expect(typeof s.messageCount).toBe('number')
      }
    })

    it('should have realistic token and message counts', () => {
      const sessions = getMockSessions()
      for (const s of sessions) {
        expect(s.tokensUsed).toBeGreaterThanOrEqual(1000)
        expect(s.tokensUsed).toBeLessThanOrEqual(51000)
        expect(s.messageCount).toBeGreaterThanOrEqual(5)
        expect(s.messageCount).toBeLessThanOrEqual(205)
      }
    })

    it('should include tags on all sessions', () => {
      const sessions = getMockSessions()
      const taggedCount = sessions.filter((s) => s.tags && s.tags.length > 0).length
      expect(taggedCount).toBe(8)
      // Different sessions have different tag sets
      const tagSets = sessions.map((s) => s.tags?.sort().join(','))
      const uniqueTagSets = new Set(tagSets)
      expect(uniqueTagSets.size).toBeGreaterThan(1)
    })

    it('should have valid ISO date strings', () => {
      const sessions = getMockSessions()
      for (const s of sessions) {
        expect(() => new Date(s.startedAt).toISOString()).not.toThrow()
        expect(() => new Date(s.lastActivity).toISOString()).not.toThrow()
      }
    })
  })
})
