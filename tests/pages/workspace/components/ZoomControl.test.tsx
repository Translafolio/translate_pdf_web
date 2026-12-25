import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ZoomControl from '@/pages/workspace/components/ZoomControl'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import type { WorkspaceState } from '@/pages/workspace/hooks/useWorkspaceState'

const show = (changes: Partial<WorkspaceState> = {}) => {
  const state = { zoom: 150, canZoomIn: true, canZoomOut: true, zoomIn: vi.fn(), zoomOut: vi.fn(), setZoom: vi.fn(), ...changes }
  render(<ZoomControl state={state as unknown as WorkspaceState} />)
  return state
}

describe('ZoomControl', () => {
  it('shows the zoom', () => {
    show()
    expect(screen.getByRole('combobox', { name: WORKSPACE_COPY.zoomLevel })).toHaveTextContent('150%')
  })

  it('zooms in and out', async () => {
    const state = show()
    await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.zoomIn }))
    await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.zoomOut }))
    expect(state.zoomIn).toHaveBeenCalledTimes(1)
    expect(state.zoomOut).toHaveBeenCalledTimes(1)
  })

  it('cannot zoom past the ends', () => {
    show({ canZoomIn: false, canZoomOut: false })
    expect(screen.getByRole('button', { name: WORKSPACE_COPY.zoomIn })).toBeDisabled()
    expect(screen.getByRole('button', { name: WORKSPACE_COPY.zoomOut })).toBeDisabled()
  })

  it('chooses a zoom from the list of levels', async () => {
    const state = show()
    await userEvent.click(screen.getByRole('combobox', { name: WORKSPACE_COPY.zoomLevel }))
    const levels = (await screen.findAllByRole('option')).map((option) => option.textContent)
    expect(levels).toEqual(['50%', '75%', '100%', '125%', '150%', '200%', '300%'])
    await userEvent.click(screen.getByRole('option', { name: '200%' }))
    expect(state.setZoom).toHaveBeenCalledWith(200)
  })
})
