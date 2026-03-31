import { create } from 'zustand'
import type { GraphData, KnowledgeNode } from '@/types'

interface GraphStore {
  graphData: GraphData
  isLoading: boolean
  selectedNode: KnowledgeNode | null
  hoveredNode: KnowledgeNode | null
  searchQuery: string

  setGraphData: (data: GraphData) => void
  setLoading: (loading: boolean) => void
  setSelectedNode: (node: KnowledgeNode | null) => void
  setHoveredNode: (node: KnowledgeNode | null) => void
  setSearchQuery: (query: string) => void
}

export const useGraphStore = create<GraphStore>((set) => ({
  graphData: { nodes: [], edges: [] },
  isLoading: false,
  selectedNode: null,
  hoveredNode: null,
  searchQuery: '',

  setGraphData: (graphData) => set({ graphData }),
  setLoading: (isLoading) => set({ isLoading }),
  setSelectedNode: (selectedNode) => set({ selectedNode }),
  setHoveredNode: (hoveredNode) => set({ hoveredNode }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}))
