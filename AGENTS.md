<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent Guide: Claw Controller Center (CCC)

> OpenClaw Session Monitor + Knowledge Graph Visualizer

## Quick Start
- `npm run dev` - Start dev server (port 3000)
- `npm run build` - Production build
- `npm run lint` - ESLint check

## Architecture
- See: `docs/architecture/README.md`
- Layers: Types → Lib (API/DB) → Store → Components → Pages
- Cross-cutting: Theme, Utils, Hooks

## Key Domains
| Domain | Docs | Description |
|--------|------|-------------|
| Sessions | docs/design/sessions.md | OpenClaw session monitoring |
| KnowledgeGraph | docs/design/knowledge-graph.md | 3D node distribution visualization |
| Dashboard | docs/design/dashboard.md | Main dashboard layout & panels |

## Conventions
- **Language**: TypeScript strict mode, all files `.ts` or `.tsx`
- **Components**: PascalCase, one component per file
- **Styling**: TailwindCSS utility classes + CSS custom properties for theme tokens
- **State**: Zustand stores in `src/lib/store/`
- **API calls**: Client layer in `src/lib/api/`, server routes in `src/app/api/`
- **Fonts**: JetBrains Mono (code/terminal), Inter (UI text)

## Theme (Cyberpunk)
- Background: `#0a0a0f` (deep dark)
- Primary: `#00ff41` (neon green)
- Secondary: `#00f0ff` (cyan)
- Accent: `#ff0080` (hot pink)
- Warning: `#ffaa00` (amber)
- Font: JetBrains Mono for all monospace/terminal elements

## Constraints
- Max component file size: 300 lines
- Three.js components must be client-only (`'use client'`)
- All API routes under `src/app/api/`
- No direct DB access from client components

## Where to Learn More
- Design: docs/design/
- Architecture: docs/architecture/
- Quality: docs/quality/
- Plans: docs/plans/
