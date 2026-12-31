import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  vi.resetModules()
})

it('validates stored preferences and restores changes on reload', async () => {
  localStorage.setItem('translafolio.appearance.mode', 'invalid')
  const { useAppearance } = await import('@/styles/appearance')
  expect(useAppearance.getState()).toMatchObject({ mode: 'system', accent: 'teal' })
  useAppearance.getState().setMode('dark')
  useAppearance.getState().setAccent('purple')
  vi.resetModules()
  const restored = await import('@/styles/appearance')
  expect(restored.useAppearance.getState()).toMatchObject({ mode: 'dark', accent: 'purple' })
})

it('keeps preferences in memory if browser storage is blocked', async () => {
  const deny = () => {
    throw new Error('Storage disabled')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(deny)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(deny)
  const { useAppearance } = await import('@/styles/appearance')
  expect(useAppearance.getState().mode).toBe('system')
  useAppearance.getState().setMode('light')
  expect(useAppearance.getState().mode).toBe('light')
})
