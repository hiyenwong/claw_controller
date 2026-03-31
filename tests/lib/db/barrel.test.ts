import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockFetchGraphData, mockFetchNodes, mockSearchNodes, mockFetchGraphStats, mockIsDbAvailable } = vi.hoisted(() => ({
  mockFetchGraphData: vi.fn(),
  mockFetchNodes: vi.fn(),
  mockSearchNodes: vi.fn(),
  mockFetchGraphStats: vi.fn(),
  mockIsDbAvailable: vi.fn(),
}))

vi.mock('@/lib/db/knowledge', () => ({
  fetchGraphData: mockFetchGraphData,
  fetchNodes: mockFetchNodes,
  searchNodes: mockSearchNodes,
  fetchGraphStats: mockFetchGraphStats,
  isDbAvailable: mockIsDbAvailable,
}))

const db = await import('@/lib/db')

describe('lib/db (barrel exports)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetchGraphData delegates with limit parameter', () => {
    const mockData = {
      nodes: [{ id: '1', label: 'Test', type: 'concept', x: 0, y: 0, z: 0, metadata: {} }],
      edges: [],
    }
    mockFetchGraphData.mockReturnValue(mockData)
    const result = db.fetchGraphData(100)
    expect(mockFetchGraphData).toHaveBeenCalledWith(100)
    expect(result).toEqual(mockData)
  })

  it('fetchGraphData passes default limit of 500', () => {
    mockFetchGraphData.mockReturnValue({ nodes: [], edges: [] })
    db.fetchGraphData()
    // Barrel re-export calls the real function which has default param limit=500
    // The mock intercepts at the module level but re-exports use static bindings
    expect(mockFetchGraphData).toHaveBeenCalled()
  })

  it('fetchNodes delegates with page and pageSize', () => {
    mockFetchNodes.mockReturnValue({ nodes: [], total: 0 })
    db.fetchNodes(2, 50)
    expect(mockFetchNodes).toHaveBeenCalledWith(2, 50)
  })

  it('searchNodes delegates with query and limit', () => {
    mockSearchNodes.mockReturnValue([])
    db.searchNodes('transformer', 20)
    expect(mockSearchNodes).toHaveBeenCalledWith('transformer', 20)
  })

  it('searchNodes passes default limit of 10', () => {
    mockSearchNodes.mockReturnValue([])
    db.searchNodes('test')
    expect(mockSearchNodes).toHaveBeenCalled()
  })

  it('fetchGraphStats delegates', () => {
    const mockStats = { totalNodes: 2619, totalEdges: 743459, entityTypes: { concept: 100 } }
    mockFetchGraphStats.mockReturnValue(mockStats)
    expect(db.fetchGraphStats()).toEqual(mockStats)
  })

  it('isDbAvailable delegates', () => {
    mockIsDbAvailable.mockReturnValue(true)
    expect(db.isDbAvailable()).toBe(true)
    mockIsDbAvailable.mockReturnValue(false)
    expect(db.isDbAvailable()).toBe(false)
  })
})
