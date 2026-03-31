// Session types for OpenClaw monitoring
export type SessionStatus = 'active' | 'idle' | 'terminated' | 'error'

export interface Session {
  id: string
  model: string
  status: SessionStatus
  startedAt: string
  lastActivity: string
  tokensUsed: number
  messageCount: number
  tags?: string[]
}

export interface SessionListResponse {
  sessions: Session[]
  total: number
  page: number
  pageSize: number
}

// Knowledge graph types
export type NodeType = 'concept' | 'entity' | 'document' | 'topic'

export interface KnowledgeNode {
  id: string
  label: string
  type: NodeType
  x: number
  y: number
  z: number
  vector?: number[]
  metadata: Record<string, unknown>
}

export interface KnowledgeEdge {
  source: string
  target: string
  weight: number
  relation: string
}

export interface GraphData {
  nodes: KnowledgeNode[]
  edges: KnowledgeEdge[]
}

export interface KnowledgeSearchResult {
  nodeId: string
  score: number
  node: KnowledgeNode
}

// OpenClaw API config
export interface OpenClawConfig {
  baseUrl: string
  apiKey?: string
  pollInterval?: number // ms, default 5000
}

// Dashboard metrics
export interface DashboardMetrics {
  activeSessions: number
  totalNodes: number
  totalEdges: number
  systemUptime: number
  lastSync: string
}
