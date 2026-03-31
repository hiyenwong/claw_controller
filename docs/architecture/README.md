# Architecture Overview

## System Diagram

```
┌─────────────────────────────────────────────────┐
│                  Browser (Client)                │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ Dashboard │  │ 3D Graph │  │ Session Panel │  │
│  │  Layout   │  │ (R3F)    │  │ (Real-time)   │  │
│  └────┬─────┘  └────┬─────┘  └──────┬────────┘  │
│       │              │                │           │
│  ┌────┴──────────────┴────────────────┴────────┐ │
│  │            Zustand Store (State)             │ │
│  └──────────────────┬──────────────────────────┘ │
└─────────────────────┼───────────────────────────┘
                      │
┌─────────────────────┼───────────────────────────┐
│              Next.js Server (API Routes)         │
│  ┌──────────────────┴──────────────────────────┐ │
│  │              API Layer                       │ │
│  │  /api/openclaw/*     /api/knowledge/*        │ │
│  └────┬────────────────────────┬────────────────┘ │
│       │                        │                  │
│  ┌────┴──────┐          ┌──────┴───────────┐     │
│  │ OpenClaw  │          │ SQLite            │     │
│  │ REST API  │          │ (Knowledge Graph) │     │
│  └───────────┘          └──────────────────┘     │
└──────────────────────────────────────────────────┘
```

## Layer Architecture

```
Types          → Shared types and interfaces
Lib/API        → OpenClaw REST API client
Lib/DB         → SQLite knowledge graph access
Lib/Store      → Zustand state management
Hooks          → Custom React hooks
Components     → UI components (layout, dashboard, three, ui)
Pages (App)    → Next.js App Router pages & API routes
```

## Domain Breakdown

### Sessions (OpenClaw)
- Fetch session list from OpenClaw REST API
- Display active/terminated sessions
- Real-time status updates via polling
- Metrics: duration, tokens, model usage

### Knowledge Graph
- Query SQLite for node/edge data
- Build force-directed 3D graph layout
- Vector similarity search for node clustering
- Interactive exploration (zoom, pan, click)

### Dashboard
- Unified layout with panels
- Responsive grid system
- Cyberpunk theme with animations
- Real-time data refresh

## Dependency Rules
- Types layer has no dependencies
- Lib layer depends only on Types
- Components depend on Lib and Types
- Pages orchestrate everything
- No circular imports
