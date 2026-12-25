import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const react = vi.hoisted(() => ({ render: vi.fn(), createRoot: vi.fn() }))

vi.mock('react-dom/client', () => ({ createRoot: react.createRoot }))
vi.mock('@/app/App', () => ({ default: () => null }))

beforeEach(() => {
  vi.resetModules()
  react.render.mockReset()
  react.createRoot.mockReset().mockReturnValue({ render: react.render })
})
afterEach(() => {
  document.body.innerHTML = ''
})

describe('main', () => {
  it('renders the app in #root, in strict mode', async () => {
    document.body.innerHTML = '<div id="root"></div>'
    await import('@/main')
    expect(react.createRoot).toHaveBeenCalledWith(document.getElementById('root'))
    const [element] = react.render.mock.calls[0] as [{ type: unknown }]
    expect(element.type).toBe(StrictMode)
  })

  it('fails loudly without #root', async () => {
    await expect(import('@/main')).rejects.toThrow('Missing #root element in index.html')
    expect(react.createRoot).not.toHaveBeenCalled()
  })
})
