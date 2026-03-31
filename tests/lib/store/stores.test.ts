import { describe, it, expect, beforeEach } from 'vitest'
import { useSessionStore } from '@/lib/store/session'
import { useGraphStore } from '@/lib/store/graph'
import type { Session, GraphData } from '@/types'

describe('useSessionStore', () => {
  beforeEach(() => {
    useSessionStore.setState({
      sessions: [],
      isLoading: false,
      error: null,
      metrics: {
        activeSessions: 0,
        totalNodes: 0,
        totalEdges: 0,
        systemUptime: 0,
        lastSync: new Date().toISOString(),
      },
      lastFetch: null,
    })
  })

  it('should have correct initial state', () => {
    const state = useSessionStore.getState()
    expect(state.sessions).toEqual([])
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
    expect(state.metrics.activeSessions).toBe(0)
    expect(state.lastFetch).toBeNull()
  })

  describe('setSessions', () => {
    it('should update sessions and lastFetch timestamp', () => {
      const sessions: Session[] = [
        {
          id: 's1',
          model: 'claude-opus-4-6',
          status: 'active',
          startedAt: '2026-01-01T00:00:00Z',
          lastActivity: '2026-01-01T01:00:00Z',
          tokensUsed: 1000,
          messageCount: 10,
        },
        {
          id: 's2',
          model: 'claude-sonnet-4-6',
          status: 'idle',
          startedAt: '2026-01-01T00:00:00Z',
          lastActivity: '2026-01-01T02:00:00Z',
          tokensUsed: 500,
          messageCount: 5,
        },
      ]

      useSessionStore.getState().setSessions(sessions)
      const state = useSessionStore.getState()

      expect(state.sessions).toHaveLength(2)
      expect(state.sessions[0].id).toBe('s1')
      expect(state.lastFetch).not.toBeNull()
      expect(state.lastFetch).toBeGreaterThan(0)
    })

    it('should count active sessions in metrics', () => {
      const sessions: Session[] = [
        { id: 's1', model: 'm1', status: 'active', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's2', model: 'm2', status: 'active', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's3', model: 'm3', status: 'idle', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's4', model: 'm4', status: 'error', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's5', model: 'm5', status: 'terminated', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
      ]

      useSessionStore.getState().setSessions(sessions)
      expect(useSessionStore.getState().metrics.activeSessions).toBe(2)
    })

    it('should update active count when sessions change from active to terminated', () => {
      const activeSessions: Session[] = [
        { id: 's1', model: 'm1', status: 'active', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's2', model: 'm2', status: 'active', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's3', model: 'm3', status: 'active', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
      ]

      useSessionStore.getState().setSessions(activeSessions)
      expect(useSessionStore.getState().metrics.activeSessions).toBe(3)

      const terminatedSessions: Session[] = [
        { id: 's1', model: 'm1', status: 'terminated', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's2', model: 'm2', status: 'terminated', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
        { id: 's3', model: 'm3', status: 'terminated', startedAt: '', lastActivity: '', tokensUsed: 0, messageCount: 0 },
      ]

      useSessionStore.getState().setSessions(terminatedSessions)
      expect(useSessionStore.getState().metrics.activeSessions).toBe(0)
    })

    it('should preserve other metrics when setting sessions', () => {
      useSessionStore.getState().updateMetrics({ totalNodes: 100, totalEdges: 200 })
      useSessionStore.getState().setSessions([])

      expect(useSessionStore.getState().metrics.totalNodes).toBe(100)
      expect(useSessionStore.getState().metrics.totalEdges).toBe(200)
    })
  })

  describe('setLoading', () => {
    it('should toggle loading state', () => {
      useSessionStore.getState().setLoading(true)
      expect(useSessionStore.getState().isLoading).toBe(true)

      useSessionStore.getState().setLoading(false)
      expect(useSessionStore.getState().isLoading).toBe(false)
    })
  })

  describe('setError', () => {
    it('should set error message', () => {
      useSessionStore.getState().setError('Connection failed')
      expect(useSessionStore.getState().error).toBe('Connection failed')

      useSessionStore.getState().setError(null)
      expect(useSessionStore.getState().error).toBeNull()
    })
  })

  describe('updateMetrics', () => {
    it('should merge partial metrics', () => {
      useSessionStore.getState().updateMetrics({ totalNodes: 500 })
      const metrics = useSessionStore.getState().metrics
      expect(metrics.totalNodes).toBe(500)
      expect(metrics.totalEdges).toBe(0) // unchanged
    })

    it('should update multiple metrics at once', () => {
      useSessionStore.getState().updateMetrics({
        totalNodes: 1000,
        totalEdges: 5000,
        systemUptime: 99.9,
      })
      const metrics = useSessionStore.getState().metrics
      expect(metrics.totalNodes).toBe(1000)
      expect(metrics.totalEdges).toBe(5000)
      expect(metrics.systemUptime).toBe(99.9)
    })
  })
})

describe('useGraphStore', () => {
  beforeEach(() => {
    useGraphStore.setState({
      graphData: { nodes: [], edges: [] },
      isLoading: false,
      selectedNode: null,
      hoveredNode: null,
      searchQuery: '',
    })
  })

  it('should have correct initial state', () => {
    const state = useGraphStore.getState()
    expect(state.graphData).toEqual({ nodes: [], edges: [] })
    expect(state.isLoading).toBe(false)
    expect(state.selectedNode).toBeNull()
    expect(state.hoveredNode).toBeNull()
    expect(state.searchQuery).toBe('')
  })

  describe('setGraphData', () => {
    it('should replace graph data entirely', () => {
      const data: GraphData = {
        nodes: [{ id: '1', label: 'Test', type: 'concept', x: 0, y: 0, z: 0, metadata: {} }],
        edges: [],
      }
      useGraphStore.getState().setGraphData(data)
      expect(useGraphStore.getState().graphData.nodes).toHaveLength(1)
      expect(useGraphStore.getState().graphData.nodes[0].label).toBe('Test')
    })
  })

  describe('setSelectedNode', () => {
    it('should select and deselect nodes', () => {
      const node = { id: '1', label: 'Test', type: 'concept' as const, x: 0, y: 0, z: 0, metadata: {} }

      useGraphStore.getState().setSelectedNode(node)
      expect(useGraphStore.getState().selectedNode).toEqual(node)

      useGraphStore.getState().setSelectedNode(null)
      expect(useGraphStore.getState().selectedNode).toBeNull()
    })
  })

  describe('setHoveredNode', () => {
    it('should track hovered node', () => {
      const node = { id: '1', label: 'Test', type: 'entity' as const, x: 0, y: 0, z: 0, metadata: {} }

      useGraphStore.getState().setHoveredNode(node)
      expect(useGraphStore.getState().hoveredNode).toEqual(node)

      useGraphStore.getState().setHoveredNode(null)
      expect(useGraphStore.getState().hoveredNode).toBeNull()
    })
  })

  describe('setSearchQuery', () => {
    it('should update search query', () => {
      useGraphStore.getState().setSearchQuery('transformer')
      expect(useGraphStore.getState().searchQuery).toBe('transformer')

      useGraphStore.getState().setSearchQuery('')
      expect(useGraphStore.getState().searchQuery).toBe('')
    })
  })

  describe('setLoading', () => {
    it('should toggle loading state', () => {
      useGraphStore.getState().setLoading(true)
      expect(useGraphStore.getState().isLoading).toBe(true)

      useGraphStore.getState().setLoading(false)
      expect(useGraphStore.getState().isLoading).toBe(false)
    })
  })
})
