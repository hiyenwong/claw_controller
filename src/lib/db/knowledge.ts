import type { GraphData, KnowledgeNode, KnowledgeSearchResult } from '@/types'

// SQLite knowledge graph data access layer
// Schema: kg_entities (id, entity_type, name, properties, created_at, updated_at)
//          kg_relations (id, source_id, target_id, rel_type, weight, properties, created_at)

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
  }
  catch {
    return false
  }
}

interface KgEntity {
  id: number
  entity_type: string
  name: string
  properties: string | null
  created_at: number
  updated_at: number
}

interface KgRelation {
  id: number
  source_id: number
  target_id: number
  rel_type: string
  weight: number
  properties: string | null
  created_at: number
}

// Map entity_type to our NodeType
function mapEntityType(entityType: string): KnowledgeNode['type'] {
  const typeMap: Record<string, KnowledgeNode['type']> = {
    concept: 'concept',
    entity: 'entity',
    document: 'document',
    topic: 'topic',
    skill: 'concept',
    tool: 'entity',
    framework: 'entity',
    library: 'entity',
    paper: 'document',
    project: 'topic',
    person: 'entity',
    organization: 'entity',
  }
  return typeMap[entityType] ?? 'entity'
}

function entityToNode(entity: KgEntity, index: number): KnowledgeNode {
  const spread = 15
  const angle = (index / 500) * Math.PI * 2
  const radius = Math.sqrt(index / 500) * spread

  return {
    id: String(entity.id),
    label: entity.name,
    type: mapEntityType(entity.entity_type),
    x: Math.cos(angle) * radius + (Math.random() - 0.5) * 2,
    y: Math.sin(angle) * radius + (Math.random() - 0.5) * 2,
    z: (Math.random() - 0.5) * 8,
    metadata: entity.properties ? JSON.parse(entity.properties) : {},
  }
}

function relationToEdge(relation: KgRelation): GraphData['edges'][number] {
  return {
    source: String(relation.source_id),
    target: String(relation.target_id),
    weight: relation.weight,
    relation: relation.rel_type,
  }
}

export function fetchGraphData(limit = 500): GraphData {
  try {
    const database = getDb()

    // Only fetch edges where both source and target are within our node limit
    const entities = database
      .prepare('SELECT * FROM kg_entities LIMIT ?')
      .all(limit) as KgEntity[]

    const entityIds = entities.map((e) => e.id)
    if (entityIds.length === 0) return { nodes: [], edges: [] }

    const placeholders = entityIds.map(() => '?').join(',')
    const edges = database
      .prepare(
        `SELECT * FROM kg_relations WHERE source_id IN (${placeholders}) AND target_id IN (${placeholders}) LIMIT ?`,
      )
      .all(...entityIds, ...entityIds, limit * 3) as KgRelation[]

    // Build node id set for fast lookup
    const nodeIdSet = new Set(entityIds.map(String))

    const nodes = entities.map((e, i) => entityToNode(e, i))
    const filteredEdges = edges
      .filter((e) => nodeIdSet.has(String(e.source_id)) && nodeIdSet.has(String(e.target_id)))
      .map(relationToEdge)

    return { nodes, edges: filteredEdges }
  }
  catch {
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
    const total = (database.prepare('SELECT COUNT(*) as count FROM kg_entities').get() as { count: number }).count
    const entities = database
      .prepare('SELECT * FROM kg_entities LIMIT ? OFFSET ?')
      .all(pageSize, offset) as KgEntity[]

    return {
      nodes: entities.map((e, i) => entityToNode(e, i + offset)),
      total,
    }
  }
  catch {
    const mock = getMockGraphData()
    return { nodes: mock.nodes.slice(0, pageSize), total: mock.nodes.length }
  }
}

export function searchNodes(query: string, limit = 10): KnowledgeSearchResult[] {
  try {
    const database = getDb()
    const entities = database
      .prepare('SELECT * FROM kg_entities WHERE name LIKE ? LIMIT ?')
      .all(`%${query}%`, limit) as KgEntity[]

    return entities.map((e) => ({
      nodeId: String(e.id),
      score: 1.0,
      node: entityToNode(e, 0),
    }))
  }
  catch {
    return getMockGraphData()
      .nodes.slice(0, limit)
      .map((n) => ({ nodeId: n.id, score: Math.random(), node: n }))
  }
}

export function fetchGraphStats(): { totalNodes: number; totalEdges: number; entityTypes: Record<string, number> } {
  try {
    const database = getDb()
    const totalNodes = (database.prepare('SELECT COUNT(*) as count FROM kg_entities').get() as { count: number }).count
    const totalEdges = (database.prepare('SELECT COUNT(*) as count FROM kg_relations').get() as { count: number }).count

    const typeRows = database
      .prepare('SELECT entity_type, COUNT(*) as cnt FROM kg_entities GROUP BY entity_type')
      .all() as { entity_type: string; cnt: number }[]

    const entityTypes: Record<string, number> = {}
    for (const row of typeRows) {
      entityTypes[row.entity_type] = row.cnt
    }

    return { totalNodes, totalEdges, entityTypes }
  }
  catch {
    return { totalNodes: 0, totalEdges: 0, entityTypes: {} }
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
