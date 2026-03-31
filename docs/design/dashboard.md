# Dashboard Design

## Overview
Main dashboard layout combining session monitoring and 3D knowledge graph in a cyberpunk terminal aesthetic.

## Layout
```
┌──────────────────────────────────────────────────────┐
│  CCC // Claw Controller Center          [status bar] │
├──────────────────┬───────────────────────────────────┤
│                  │                                   │
│  Session Panel   │     3D Knowledge Graph            │
│  ┌────────────┐  │     ┌─────────────────────────┐   │
│  │ Terminal   │  │     │                         │   │
│  │ Log Feed   │  │     │    Force-Directed       │   │
│  │            │  │     │    3D Graph             │   │
│  ├────────────┤  │     │                         │   │
│  │ Session    │  │     │                         │   │
│  │ List       │  │     └─────────────────────────┘   │
│  │            │  │                                   │
│  └────────────┘  │                                   │
├──────────────────┴───────────────────────────────────┤
│  [metrics bar]  sessions: 12  nodes: 847  uptime: 99%│
└──────────────────────────────────────────────────────┘
```

## Theme Tokens
```css
:root {
  --bg-primary: #0a0a0f;
  --bg-secondary: #12121a;
  --bg-tertiary: #1a1a2e;
  --neon-green: #00ff41;
  --neon-cyan: #00f0ff;
  --neon-pink: #ff0080;
  --neon-amber: #ffaa00;
  --text-primary: #e0e0e0;
  --text-dim: #666680;
  --border-glow: rgba(0, 255, 65, 0.3);
  --font-mono: 'JetBrains Mono', monospace;
}
```

## Animations
- Scan line overlay (subtle CRT effect)
- Glitch text effect for header
- Typing animation for terminal log
- Pulse animation for active status indicators
- Smooth camera transitions in 3D view

## Quality Gates
- [ ] Responsive layout (min 1024px for 3D view)
- [ ] prefers-reduced-motion support
- [ ] All animations GPU-accelerated
