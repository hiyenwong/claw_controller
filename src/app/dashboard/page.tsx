'use client'

import { useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { Header } from '@/components/layout/header'
import { MetricsBar } from '@/components/layout/footer'
import { Panel } from '@/components/ui'
import { SessionList } from '@/components/dashboard/session-list'
import { TerminalFeed } from '@/components/dashboard/terminal-feed'
import { useSessionStore } from '@/lib/store'
import type { GraphData, SessionListResponse } from '@/types'

const KnowledgeGraph3D = dynamic(
  () => import('@/components/three/knowledge-graph-3d').then((m) => m.KnowledgeGraph3D),
  { ssr: false, loading: () => <GraphLoader /> },
)

function GraphLoader() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-neon-cyan text-sm animate-neon-pulse">
        {'> INITIALIZING 3D RENDERER...'}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { sessions, setSessions, metrics, updateMetrics } = useSessionStore()

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/openclaw/sessions')
      const data: SessionListResponse = await res.json()
      setSessions(data.sessions)
    } catch {
      // Keep existing data on error
    }
  }, [setSessions])

  const fetchGraph = useCallback(async () => {
    try {
      const res = await fetch('/api/knowledge/graph?limit=100')
      const data: GraphData = await res.json()
      updateMetrics({
        totalNodes: data.nodes.length,
        totalEdges: data.edges.length,
      })
      return data
    } catch {
      return { nodes: [], edges: [] }
    }
  }, [updateMetrics])

  useEffect(() => {
    fetchSessions()
    fetchGraph()
    const interval = setInterval(fetchSessions, 5000)
    return () => clearInterval(interval)
  }, [fetchSessions, fetchGraph])

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-0 overflow-hidden">
        {/* Left Panel - Sessions */}
        <aside className="border-r border-neon-green/10 flex flex-col gap-0 overflow-hidden">
          <Panel title="Terminal Feed" variant="cyan" className="border-0 rounded-none border-b border-neon-cyan/20">
            <TerminalFeed sessions={sessions} />
          </Panel>
          <Panel title="Sessions" variant="green" className="border-0 rounded-none flex-1 flex flex-col">
            <SessionList sessions={sessions} />
          </Panel>
        </aside>

        {/* Right Panel - 3D Graph */}
        <section className="relative">
          <div className="absolute top-3 left-3 z-10">
            <Panel title="Knowledge Graph" variant="pink" className="bg-bg-secondary/90 backdrop-blur-sm">
              <div className="flex gap-4 text-[10px] text-text-dim">
                <span><span className="inline-block w-2 h-2 rounded-full bg-neon-green mr-1" />Concept</span>
                <span><span className="inline-block w-2 h-2 rounded-full bg-neon-cyan mr-1" />Entity</span>
                <span><span className="inline-block w-2 h-2 rounded-full bg-neon-pink mr-1" />Document</span>
                <span><span className="inline-block w-2 h-2 rounded-full bg-neon-amber mr-1" />Topic</span>
              </div>
            </Panel>
          </div>
          <KnowledgeGraph3D
            graphData={mockGraphData}
          />
        </section>
      </main>
      <MetricsBar
        activeSessions={metrics.activeSessions}
        totalNodes={metrics.totalNodes}
        totalEdges={metrics.totalEdges}
      />
    </div>
  )
}

// Temporary mock data until graph API is fully connected
const mockGraphData: GraphData = {
  nodes: [
    { id: 'n1', label: 'Machine Learning', type: 'concept', x: 0, y: 2, z: 0, metadata: { importance: 1 } },
    { id: 'n2', label: 'Neural Networks', type: 'concept', x: -3, y: 1, z: 1, metadata: { importance: 0.9 } },
    { id: 'n3', label: 'Transformers', type: 'entity', x: 3, y: 1, z: -1, metadata: { importance: 0.95 } },
    { id: 'n4', label: 'RAG', type: 'topic', x: -2, y: -2, z: 2, metadata: { importance: 0.8 } },
    { id: 'n5', label: 'Vector DB', type: 'entity', x: 2, y: -2, z: -2, metadata: { importance: 0.75 } },
    { id: 'n6', label: 'Prompt Eng', type: 'topic', x: 4, y: 3, z: 1, metadata: { importance: 0.7 } },
    { id: 'n7', label: 'RLHF', type: 'concept', x: -4, y: 3, z: -1, metadata: { importance: 0.65 } },
    { id: 'n8', label: 'Knowledge Graph', type: 'entity', x: 0, y: -4, z: 0, metadata: { importance: 0.85 } },
    { id: 'n9', label: 'Fine-tuning', type: 'topic', x: 5, y: -1, z: 2, metadata: { importance: 0.6 } },
    { id: 'n10', label: 'Embeddings', type: 'concept', x: -1, y: 4, z: -2, metadata: { importance: 0.8 } },
    { id: 'n11', label: 'Multi-Agent', type: 'topic', x: -3, y: -3, z: -1, metadata: { importance: 0.7 } },
    { id: 'n12', label: 'Code Gen', type: 'entity', x: 3, y: -3, z: 3, metadata: { importance: 0.75 } },
    { id: 'n13', label: 'Attention', type: 'concept', x: 2, y: 4, z: -1, metadata: { importance: 0.9 } },
    { id: 'n14', label: 'Constitutional AI', type: 'document', x: -5, y: 0, z: 1, metadata: { importance: 0.55 } },
    { id: 'n15', label: 'Chain-of-Thought', type: 'topic', x: 4, y: -4, z: -1, metadata: { importance: 0.7 } },
  ],
  edges: [
    { source: 'n1', target: 'n2', weight: 0.9, relation: 'includes' },
    { source: 'n1', target: 'n3', weight: 0.95, relation: 'includes' },
    { source: 'n2', target: 'n3', weight: 0.8, relation: 'evolved_to' },
    { source: 'n3', target: 'n6', weight: 0.7, relation: 'uses' },
    { source: 'n4', target: 'n5', weight: 0.85, relation: 'requires' },
    { source: 'n4', target: 'n8', weight: 0.6, relation: 'related' },
    { source: 'n5', target: 'n10', weight: 0.9, relation: 'stores' },
    { source: 'n1', target: 'n7', weight: 0.75, relation: 'trained_by' },
    { source: 'n7', target: 'n14', weight: 0.7, relation: 'related' },
    { source: 'n3', target: 'n13', weight: 0.95, relation: 'uses' },
    { source: 'n6', target: 'n15', weight: 0.8, relation: 'technique' },
    { source: 'n11', target: 'n12', weight: 0.65, relation: 'enables' },
    { source: 'n1', target: 'n9', weight: 0.7, relation: 'method' },
    { source: 'n10', target: 'n3', weight: 0.85, relation: 'input_to' },
    { source: 'n4', target: 'n1', weight: 0.6, relation: 'augments' },
    { source: 'n2', target: 'n7', weight: 0.7, relation: 'technique' },
  ],
}
