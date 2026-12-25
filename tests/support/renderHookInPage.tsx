import { useEffect } from 'react'
import { renderPage, type PageOptions } from './renderPage'

/**
 * Renders a hook on a route of its own, like `renderPage`, for the hooks that read the address.
 * `result.current` is what the hook gave on its last render.
 */
export const renderHookInPage = async <T,>(hook: () => T, options: PageOptions) => {
  const result = { current: undefined as T }
  const Probe = () => {
    const value = hook()
    useEffect(() => {
      result.current = value
    })
    return null
  }
  const view = await renderPage(<Probe />, options)
  return { ...view, result }
}
