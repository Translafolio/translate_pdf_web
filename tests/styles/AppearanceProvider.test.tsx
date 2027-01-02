import { act, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import AppearanceProvider from '@/styles/AppearanceProvider'
import { useAppearance } from '@/styles/appearance'

afterEach(() => vi.unstubAllGlobals())

it('applies the system scheme until an explicit mode is chosen', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  render(<AppearanceProvider>Workspace</AppearanceProvider>)
  const root = document.documentElement
  expect(root).toHaveClass('dark')
  act(() => useAppearance.getState().setMode('light'))
  expect(root).toHaveClass('light')
  expect(root).not.toHaveClass('dark')
  act(() => useAppearance.getState().setMode('dark'))
  expect(root.style.colorScheme).toBe('dark')
})
