import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockDbPrepare } = vi.hoisted(() => ({
  mockDbPrepare: vi.fn(),
}))

vi.mock('better-sqlite3', () => ({
  default: class MockDatabase {
    prepare = mockDbPrepare
    pragma = vi.fn()
  },
}))

const knowledgeInternal = await import('@/lib/db/knowledge')

describe('lib/db/knowledge (internal logic)', () => {
  beforeEach(() => {
    mockDbPrepare.mockReset()
    mockDbPrepare.mockReturnValue({
      all: vi.fn().mockReturnValue([]),
      get: vi.fn().mockReturnValue({ count: 0 }),
    })
  })

  it('should return mock data when database throws', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('DB unavailable') })
    const result = knowledgeInternal.fetchGraphData(10)
    expect(result.nodes.length).toBeGreaterThan(0)
    expect(result.edges.length).toBeGreaterThan(0)
  })

  it('mock data should have known labels', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const result = knowledgeInternal.fetchGraphData(10)
    const labels = result.nodes.map((n) => n.label)
    expect(labels).toContain('Machine Learning')
    expect(labels).toContain('Transformers')
    expect(labels).toContain('RAG')
    expect(labels).toContain('Knowledge Graph')
  })

  it('mock data nodes should have valid structure', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const result = knowledgeInternal.fetchGraphData(10)
    const validTypes = ['concept', 'entity', 'document', 'topic']
    for (const node of result.nodes) {
      expect(node.id).toBeTruthy()
      expect(node.label).toBeTruthy()
      expect(validTypes).toContain(node.type)
      expect(typeof node.x).toBe('number')
      expect(typeof node.y).toBe('number')
      expect(typeof node.z).toBe('number')
      expect(typeof node.metadata).toBe('object')
    }
  })

  it('mock data edges should have valid structure', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const result = knowledgeInternal.fetchGraphData(10)
    for (const edge of result.edges) {
      expect(typeof edge.source).toBe('string')
      expect(typeof edge.target).toBe('string')
      expect(typeof edge.weight).toBe('number')
      expect(edge.weight).toBeGreaterThanOrEqual(0)
      expect(edge.weight).toBeLessThanOrEqual(1)
      expect(typeof edge.relation).toBe('string')
    }
  })

  it('mock data edges should reference valid node IDs', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const result = knowledgeInternal.fetchGraphData(10)
    const nodeIds = new Set(result.nodes.map((n) => n.id))
    for (const edge of result.edges) {
      expect(nodeIds.has(edge.source)).toBe(true)
      expect(nodeIds.has(edge.target)).toBe(true)
    }
  })

  it('mock nodes should have diverse types', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const result = knowledgeInternal.fetchGraphData(10)
    const types = new Set(result.nodes.map((n) => n.type))
    expect(types.size).toBeGreaterThan(1)
  })

  it('fetchNodes should return mock data on error', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const result = knowledgeInternal.fetchNodes(1, 10)
    expect(result.nodes.length).toBeGreaterThan(0)
    expect(result.total).toBeGreaterThan(0)
  })

  it('searchNodes should return mock data on error', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const results = knowledgeInternal.searchNodes('test', 5)
    expect(results.length).toBeGreaterThan(0)
    for (const r of results) {
      expect(r.nodeId).toBeTruthy()
      expect(r.score).toBeGreaterThanOrEqual(0)
      expect(r.node).toBeTruthy()
    }
  })

  it('fetchGraphStats should return zeros on error', () => {
    mockDbPrepare.mockImplementation(() => { throw new Error('fail') })
    const stats = knowledgeInternal.fetchGraphStats()
    expect(stats.totalNodes).toBe(0)
    expect(stats.totalEdges).toBe(0)
    expect(stats.entityTypes).toEqual({})
  })
})
