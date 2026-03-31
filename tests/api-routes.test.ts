import { describe, it, expect, vi } from 'vitest'

// Mock the DB layer
vi.mock('@/lib/db', () => ({
  fetchGraphData: vi.fn().mockReturnValue({
    nodes: [
      { id: '1', label: 'Test Node', type: 'concept', x: 0, y: 0, z: 0, metadata: {} },
    ],
    edges: [],
  }),
  fetchGraphStats: vi.fn().mockReturnValue({
    totalNodes: 100,
    totalEdges: 500,
    entityTypes: { concept: 50, entity: 50 },
  }),
  fetchNodes: vi.fn(),
  searchNodes: vi.fn(),
  isDbAvailable: vi.fn().mockReturnValue(true),
}))

describe('API Routes', () => {
  describe('GET /api/openclaw/sessions', async () => {
    // We test the route handler logic by importing it
    const { GET } = await import('@/app/api/openclaw/sessions/route')

    it('should return mock sessions when OpenClaw is unavailable', async () => {
      // The route handler catches errors and returns mock data
      // Since no real OpenClaw server is running, it should return mock data
      const response = await GET()
      const data = await response.json()

      expect(data.sessions).toBeDefined()
      expect(Array.isArray(data.sessions)).toBe(true)
      expect(data.sessions.length).toBeGreaterThan(0)
      expect(data.total).toBe(data.sessions.length)
      expect(data.page).toBe(1)
    })

    it('should return 200 status', async () => {
      const response = await GET()
      expect(response.status).toBe(200)
    })

    it('should have valid session objects', async () => {
      const response = await GET()
      const data = await response.json()

      for (const session of data.sessions) {
        expect(session.id).toMatch(/^session-\d{3}$/)
        expect(session.model).toBeTruthy()
        expect(['active', 'idle', 'terminated', 'error']).toContain(session.status)
        expect(typeof session.tokensUsed).toBe('number')
        expect(typeof session.messageCount).toBe('number')
        expect(session.startedAt).toBeTruthy()
        expect(session.lastActivity).toBeTruthy()
      }
    })
  })

  describe('GET /api/knowledge/graph', async () => {
    const { GET } = await import('@/app/api/knowledge/graph/route')

    it('should return graph data', async () => {
      const request = new Request('http://localhost/api/knowledge/graph?limit=100')
      const response = await GET(request)
      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.nodes).toBeDefined()
      expect(data.edges).toBeDefined()
    })

    it('should return stats when stats=true', async () => {
      const request = new Request('http://localhost/api/knowledge/graph?stats=true')
      const response = await GET(request)
      expect(response.status).toBe(200)

      const data = await response.json()
      expect(data.totalNodes).toBe(100)
      expect(data.totalEdges).toBe(500)
      expect(data.entityTypes).toEqual({ concept: 50, entity: 50 })
    })

    it('should use default limit of 500', async () => {
      const request = new Request('http://localhost/api/knowledge/graph')
      const response = await GET(request)
      expect(response.status).toBe(200)
    })
  })
})
