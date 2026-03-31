'use client'

import { useEffect, useCallback, useState } from 'react'
import dynamic from 'next/dynamic'
import { Header } from '@/components/layout/header'
import { MetricsBar } from '@/components/layout/footer'
import { Panel } from '@/components/ui'
import { SessionList } from '@/components/dashboard/session-list'
import { TerminalFeed } from '@/components/dashboard/terminal-feed'
import { useSessionStore, useGraphStore } from '@/lib/store'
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
  const { graphData, setGraphData } = useGraphStore()
  const [graphReady, setGraphReady] = useState(false)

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
      setGraphData(data)
      updateMetrics({
        totalNodes: data.nodes.length,
        totalEdges: data.edges.length,
      })
      setGraphReady(true)
    } catch {
      setGraphReady(true)
    }
  }, [setGraphData, updateMetrics])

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
          {graphReady && <KnowledgeGraph3D graphData={graphData} />}
          {!graphReady && <GraphLoader />}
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
