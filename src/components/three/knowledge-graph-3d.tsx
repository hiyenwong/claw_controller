'use client'

import { useRef, useMemo, useCallback, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import * as THREE from 'three'
import type { GraphData, KnowledgeNode } from '@/types'

// Node colors by type
const nodeColors: Record<KnowledgeNode['type'], string> = {
  concept: '#00ff41',
  entity: '#00f0ff',
  document: '#ff0080',
  topic: '#ffaa00',
}

// Physics simulation for force-directed layout
function useForceLayout(nodes: KnowledgeNode[], edges: GraphData['edges']) {
  const positionsRef = useRef<Float32Array>(new Float32Array(nodes.length * 3))
  const velocitiesRef = useRef<Float32Array>(new Float32Array(nodes.length * 3))

  const nodeMap = useMemo(() => {
    const map = new Map<string, number>()
    nodes.forEach((n, i) => map.set(n.id, i))
    return map
  }, [nodes])

  // Initialize positions from data
  useMemo(() => {
    const pos = positionsRef.current
    nodes.forEach((node, i) => {
      pos[i * 3] = node.x
      pos[i * 3 + 1] = node.y
      pos[i * 3 + 2] = node.z
    })
  }, [nodes])

  // Run physics step
  useFrame(() => {
    const pos = positionsRef.current
    const vel = velocitiesRef.current
    const damping = 0.92
    const repulsion = 0.5
    const attraction = 0.01
    const centerForce = 0.005

    // Reset forces
    for (let i = 0; i < nodes.length; i++) {
      vel[i * 3] *= damping
      vel[i * 3 + 1] *= damping
      vel[i * 3 + 2] *= damping
    }

    // Repulsion between all nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = pos[j * 3] - pos[i * 3]
        const dy = pos[j * 3 + 1] - pos[i * 3 + 1]
        const dz = pos[j * 3 + 2] - pos[i * 3 + 2]
        const distSq = Math.max(dx * dx + dy * dy + dz * dz, 0.1)
        const force = repulsion / distSq
        const dist = Math.sqrt(distSq)

        vel[i * 3] -= (dx / dist) * force
        vel[i * 3 + 1] -= (dy / dist) * force
        vel[i * 3 + 2] -= (dz / dist) * force
        vel[j * 3] += (dx / dist) * force
        vel[j * 3 + 1] += (dy / dist) * force
        vel[j * 3 + 2] += (dz / dist) * force
      }
    }

    // Attraction along edges
    for (const edge of edges) {
      const si = nodeMap.get(edge.source)
      const ti = nodeMap.get(edge.target)
      if (si === undefined || ti === undefined) continue

      const dx = pos[ti * 3] - pos[si * 3]
      const dy = pos[ti * 3 + 1] - pos[si * 3 + 1]
      const dz = pos[ti * 3 + 2] - pos[si * 3 + 2]
      const force = attraction * edge.weight

      vel[si * 3] += dx * force
      vel[si * 3 + 1] += dy * force
      vel[si * 3 + 2] += dz * force
      vel[ti * 3] -= dx * force
      vel[ti * 3 + 1] -= dy * force
      vel[ti * 3 + 2] -= dz * force
    }

    // Center gravity
    for (let i = 0; i < nodes.length; i++) {
      vel[i * 3] -= pos[i * 3] * centerForce
      vel[i * 3 + 1] -= pos[i * 3 + 1] * centerForce
      vel[i * 3 + 2] -= pos[i * 3 + 2] * centerForce
    }

    // Apply velocity
    for (let i = 0; i < nodes.length; i++) {
      pos[i * 3] += vel[i * 3]
      pos[i * 3 + 1] += vel[i * 3 + 1]
      pos[i * 3 + 2] += vel[i * 3 + 2]
    }
  })

  return positionsRef
}

function Nodes({ nodes, positionsRef }: {
  nodes: KnowledgeNode[]
  positionsRef: React.RefObject<Float32Array>
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(() => {
    if (!meshRef.current || !positionsRef.current) return
    const pos = positionsRef.current
    nodes.forEach((node, i) => {
      dummy.position.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
      const importance = (node.metadata?.importance as number) ?? 0.5
      const scale = 0.15 + importance * 0.3
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  const colorArray = useMemo(() => {
    const colors = new Float32Array(nodes.length * 3)
    const color = new THREE.Color()
    nodes.forEach((node, i) => {
      color.set(nodeColors[node.type])
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    })
    return colors
  }, [nodes])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, nodes.length]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshBasicMaterial color={nodeColors.concept} />
      <instancedBufferAttribute attach="geometry-attributes-color" args={[colorArray, 3]} />
    </instancedMesh>
  )
}

function NodeLabels({ nodes, positionsRef }: {
  nodes: KnowledgeNode[]
  positionsRef: React.RefObject<Float32Array>
}) {
  return (
    <>
      {nodes.map((node, i) => (
        <NodeLabel key={node.id} node={node} index={i} positionsRef={positionsRef} />
      ))}
    </>
  )
}

function NodeLabel({ node, index, positionsRef }: {
  node: KnowledgeNode
  index: number
  positionsRef: React.RefObject<Float32Array>
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <group position={[
      positionsRef.current?.[index * 3] ?? 0,
      positionsRef.current?.[index * 3 + 1] ?? 0,
      positionsRef.current?.[index * 3 + 2] ?? 0,
    ]}>
      <mesh
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshBasicMaterial
          color={nodeColors[node.type]}
          transparent
          opacity={hovered ? 0.9 : 0.3}
        />
      </mesh>
      {hovered && (
        <Html distanceFactor={15}>
          <div className="bg-bg-secondary border border-neon-green/40 px-2 py-1 rounded text-xs text-neon-green whitespace-nowrap pointer-events-none shadow-[0_0_10px_rgba(0,255,65,0.3)]">
            {node.label}
            <div className="text-[9px] text-text-dim mt-0.5">{node.type}</div>
          </div>
        </Html>
      )}
    </group>
  )
}

function Edges({ edges, nodes, nodeMap, positionsRef }: {
  edges: GraphData['edges']
  nodes: KnowledgeNode[]
  nodeMap: Map<string, number>
  positionsRef: React.RefObject<Float32Array>
}) {
  const lineRef = useRef<THREE.LineSegments>(null)

  const lineGeometry = useMemo(() => {
    const positions = new Float32Array(edges.length * 6)
    const colors = new Float32Array(edges.length * 6)
    const color = new THREE.Color('#00ff41')

    edges.forEach((edge, i) => {
      const si = nodeMap.get(edge.source) ?? 0
      const ti = nodeMap.get(edge.target) ?? 0
      const pos = positionsRef.current
      if (!pos) return

      positions[i * 6] = pos[si * 3]
      positions[i * 6 + 1] = pos[si * 3 + 1]
      positions[i * 6 + 2] = pos[si * 3 + 2]
      positions[i * 6 + 3] = pos[ti * 3]
      positions[i * 6 + 4] = pos[ti * 3 + 1]
      positions[i * 6 + 5] = pos[ti * 3 + 2]

      color.set(nodeColors[nodes[si]?.type ?? 'concept'])
      const alpha = edge.weight * 0.4
      colors[i * 6] = color.r * alpha
      colors[i * 6 + 1] = color.g * alpha
      colors[i * 6 + 2] = color.b * alpha
      colors[i * 6 + 3] = color.r * alpha
      colors[i * 6 + 4] = color.g * alpha
      colors[i * 6 + 5] = color.b * alpha
    })

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [edges, nodes, nodeMap, positionsRef])

  useFrame(() => {
    if (!lineRef.current || !positionsRef.current) return
    const pos = positionsRef.current
    const positions = lineRef.current.geometry.attributes.position.array as Float32Array

    edges.forEach((edge, i) => {
      const si = nodeMap.get(edge.source) ?? 0
      const ti = nodeMap.get(edge.target) ?? 0
      positions[i * 6] = pos[si * 3]
      positions[i * 6 + 1] = pos[si * 3 + 1]
      positions[i * 6 + 2] = pos[si * 3 + 2]
      positions[i * 6 + 3] = pos[ti * 3]
      positions[i * 6 + 4] = pos[ti * 3 + 1]
      positions[i * 6 + 5] = pos[ti * 3 + 2]
    })

    lineRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <lineSegments ref={lineRef} geometry={lineGeometry}>
      <lineBasicMaterial vertexColors transparent opacity={0.6} />
    </lineSegments>
  )
}

function GridFloor() {
  return (
    <gridHelper
      args={[30, 30, '#1a1a2e', '#0f0f1a']}
      position={[0, -8, 0]}
      rotation={[0, 0, 0]}
    />
  )
}

export function KnowledgeGraph3D({ graphData }: { graphData: GraphData }) {
  const { nodes, edges } = graphData
  const positionsRef = useForceLayout(nodes, edges)

  const nodeMap = useMemo(() => {
    const map = new Map<string, number>()
    nodes.forEach((n, i) => map.set(n.id, i))
    return map
  }, [nodes])

  const handleCreated = useCallback((state: { camera: THREE.Camera }) => {
    state.camera.position.set(0, 5, 20)
  }, [])

  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-text-dim text-sm">
        Waiting for graph data...
      </div>
    )
  }

  return (
    <Canvas onCreated={handleCreated} style={{ background: 'transparent' }}>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.5} color="#00ff41" />
      <pointLight position={[-10, -10, -10]} intensity={0.3} color="#00f0ff" />

      <Nodes nodes={nodes} positionsRef={positionsRef} />
      <Edges edges={edges} nodes={nodes} nodeMap={nodeMap} positionsRef={positionsRef} />
      {nodes.length <= 30 && (
        <NodeLabels nodes={nodes} positionsRef={positionsRef} />
      )}
      <GridFloor />

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
        minDistance={5}
        maxDistance={50}
      />
    </Canvas>
  )
}
