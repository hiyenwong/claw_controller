import '@testing-library/jest-dom/vitest'

import React from 'react'
import { vi, beforeEach, afterEach } from 'vitest'

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
}))

// Mock Next.js dynamic import
vi.mock('next/dynamic', () => ({
  default: (loader: () => Promise<{ default: React.ComponentType<Record<string, unknown>> }>) => {
    const DynamicComponent = (props: Record<string, unknown>) => {
      const [Mod, setMod] = React.useState<React.ComponentType<Record<string, unknown>> | null>(null)
      React.useEffect(() => {
        loader().then((m) => setMod(() => m.default))
      }, [loader])
      if (!Mod) return null
      return React.createElement(Mod, props)
    }
    DynamicComponent.displayName = 'DynamicComponent'
    return DynamicComponent
  },
}))

// Suppress console.error for expected test errors
const originalError = console.error
beforeEach(() => {
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('Warning:')) return
    originalError.call(console, ...args)
  }
})

afterEach(() => {
  console.error = originalError
})
