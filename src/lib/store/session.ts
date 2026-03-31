import { create } from 'zustand'
import type { Session, DashboardMetrics } from '@/types'

interface SessionStore {
  sessions: Session[]
  isLoading: boolean
  error: string | null
  metrics: DashboardMetrics
  lastFetch: number | null

  setSessions: (sessions: Session[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  updateMetrics: (metrics: Partial<DashboardMetrics>) => void
}

export const useSessionStore = create<SessionStore>((set) => ({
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

  setSessions: (sessions) =>
    set((state) => ({
      sessions,
      lastFetch: Date.now(),
      metrics: {
        ...state.metrics,
        activeSessions: sessions.filter((s) => s.status === 'active').length,
      },
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  updateMetrics: (metrics) =>
    set((state) => ({
      metrics: { ...state.metrics, ...metrics },
    })),
}))
