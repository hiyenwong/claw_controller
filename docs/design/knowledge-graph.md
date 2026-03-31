# Knowledge Graph Domain Design

## Overview
3D interactive visualization of knowledge graph nodes stored in SQLite with vector similarity clustering.

## Data Model
```typescript
interface KnowledgeNode {
  id: string
  label: string
  type: 'concept' | 'entity' | 'document' | 'topic'
  x: number
  y: number
  z: number
  vector?: number[]  // embedding for similarity
  metadata: Record<string, unknown>
}

interface KnowledgeEdge {
  source: string
  target: string
  weight: number
  relation: string
}
```

## SQLite Schema
- Table `nodes` with vector extension column
- Table `edges` with source/target foreign keys
- Virtual table using FTS5 for text search

## API Routes (Next.js)
- `GET /api/knowledge/graph` - Full graph data (nodes + edges)
- `GET /api/knowledge/nodes` - List nodes with pagination
- `GET /api/knowledge/search?q=` - Vector similarity search
- `GET /api/knowledge/node/[id]` - Single node detail

## 3D Visualization (React Three Fiber)
- Force-directed layout using custom physics
- Nodes as glowing spheres, sized by importance
- Edges as translucent lines with gradient
- Clustering by vector similarity (cosine distance)
- Orbit controls for navigation
- Hover tooltip with node info
- Click to focus/expand cluster

## Quality Gates
- [ ] Lazy load graph data for large graphs (>1000 nodes)
- [ ] LOD (Level of Detail) for distant nodes
- [ ] Fallback 2D canvas for low-performance devices
