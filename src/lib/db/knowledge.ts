import type { GraphData, KnowledgeNode, KnowledgeSearchResult } from '@/types'

// SQLite will be initialized server-side only
// This module provides the data access layer for knowledge graph

let _db: import('better-sqlite3').Database | undefined

function getDb(): import('better-sqlite3').Database {
  if (!_db) {
    // Dynamic import to avoid bundling sqlite3 on client
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require('better-sqlite3')
    const dbPath = process.env.KNOWLEDGE_DB_PATH ?? './data/knowledge.db'
    const database = new Database(dbPath, { readonly: true })
    database.pragma('journal_mode = WAL')
    _db = database
  }
  return _db!
}

export function isDbAvailable(): boolean {
  try {
    getDb()
    return true
  } catch {
    return false
  }
}

export function fetchGraphData(limit = 500): GraphData {
  try {
    const database = getDb()

    const nodes = database
      .prepare('SELECT * FROM nodes LIMIT ?')
      .all(limit) as KnowledgeNode[]

    const edges = database
      .prepare(
        'SELECT e.* FROM edges e INNER JOIN nodes n1 ON e.source = n1.id INNER JOIN nodes n2 ON e.target = n2.id LIMIT ?',
      )
      .all(limit * 2) as GraphData['edges']

    return { nodes, edges }
  } catch {
    return getMockGraphData()
  }
}

export function fetchNodes(
  page = 1,
  pageSize = 50,
): { nodes: KnowledgeNode[]; total: number } {
  try {
    const database = getDb()
    const offset = (page - 1) * pageSize
    const total = (database.prepare('SELECT COUNT(*) as count FROM nodes').get() as { count: number }).count
    const nodes = database
      .prepare('SELECT * FROM nodes LIMIT ? OFFSET ?')
      .all(pageSize, offset) as KnowledgeNode[]

    return { nodes, total }
  } catch {
    const mock = getMockGraphData()
    return { nodes: mock.nodes.slice(0, pageSize), total: mock.nodes.length }
  }
}

export function searchNodes(query: string, limit = 10): KnowledgeSearchResult[] {
  try {
    const database = getDb()
    const results = database
      .prepare(
        `SELECT n.*, fts.rank FROM nodes n
         INNER JOIN nodes_fts fts ON n.id = fts.rowid
         WHERE nodes_fts MATCH ? ORDER BY fts.rank LIMIT ?`,
      )
      .all(query, limit) as (KnowledgeNode & { rank: number })[]

    return results.map((r) => ({
      nodeId: r.id,
      score: r.rank,
      node: r,
    }))
  } catch {
    return getMockGraphData()
      .nodes.slice(0, limit)
      .map((n) => ({ nodeId: n.id, score: Math.random(), node: n }))
  }
}

// Mock data for development
function getMockGraphData(): GraphData {
  const types: KnowledgeNode['type'][] = ['concept', 'entity', 'document', 'topic']
  const labels = [
    'Machine Learning', 'Neural Networks', 'Transformers', 'Attention Mechanism',
    'RAG', 'Vector Database', 'Embeddings', 'Prompt Engineering',
    'Fine-tuning', 'RLHF', 'Constitutional AI', 'Chain-of-Thought',
    'Retrieval Augmented Generation', 'Knowledge Graph', 'Semantic Search',
    'Few-Shot Learning', 'Zero-Shot', 'Multi-Agent', 'Tool Use', 'Code Generation',
  ]

  const nodes: KnowledgeNode[] = labels.map((label, i) => ({
    id: `node-${i}`,
    label,
    type: types[i % types.length],
    x: (Math.random() - 0.5) * 20,
    y: (Math.random() - 0.5) * 20,
    z: (Math.random() - 0.5) * 10,
    metadata: { importance: Math.random() },
  }))

  const edges: GraphData['edges'] = []
  for (let i = 0; i < nodes.length; i++) {
    const connections = Math.floor(Math.random() * 3) + 1
    for (let j = 0; j < connections; j++) {
      const target = Math.floor(Math.random() * nodes.length)
      if (target !== i) {
        edges.push({
          source: nodes[i].id,
          target: nodes[target].id,
          weight: Math.random(),
          relation: ['related_to', 'part_of', 'derived_from'][Math.floor(Math.random() * 3)],
        })
      }
    }
  }

  return { nodes, edges }
}
