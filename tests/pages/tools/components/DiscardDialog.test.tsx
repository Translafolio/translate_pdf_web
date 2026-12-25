import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DiscardDialog from '@/pages/tools/components/DiscardDialog'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'
import type { DiscardGuard } from '@/pages/tools/hooks/useDiscardGuard'

const show = (isAsking = true) => {
  const guard = { isAsking, keep: vi.fn(), discard: vi.fn(), returnFocus: vi.fn() } as unknown as DiscardGuard
  const view = render(<DiscardDialog guard={guard} />)
  return { guard, ...view }
}

describe('DiscardDialog', () => {
  it('stays closed until the guard asks', () => {
    show(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks whether to discard the result', async () => {
    show()
    expect(await screen.findByRole('dialog', { name: TOOL_RUN_COPY.discardTitle })).toBeInTheDocument()
    expect(screen.getByText(TOOL_RUN_COPY.discardText)).toBeInTheDocument()
  })

  it('keeps the result when asked to', async () => {
    const { guard } = show()
    await userEvent.click(await screen.findByRole('button', { name: TOOL_RUN_COPY.discardKeep }))
    expect(guard.keep).toHaveBeenCalledTimes(1)
    expect(guard.discard).not.toHaveBeenCalled()
  })

  it('discards the result when asked to', async () => {
    const { guard } = show()
    await userEvent.click(await screen.findByRole('button', { name: TOOL_RUN_COPY.discardConfirm }))
    expect(guard.discard).toHaveBeenCalledTimes(1)
    expect(guard.keep).not.toHaveBeenCalled()
  })

  it('keeps the result when it is dismissed with Escape', async () => {
    const { guard } = show()
    await screen.findByRole('dialog')
    await userEvent.keyboard('{Escape}')
    expect(guard.keep).toHaveBeenCalledTimes(1)
  })

  it('returns the focus once it has closed', async () => {
    const { guard, rerender } = show()
    await screen.findByRole('dialog')
    rerender(<DiscardDialog guard={{ ...guard, isAsking: false } as DiscardGuard} />)
    await vi.waitFor(() => expect(guard.returnFocus).toHaveBeenCalled())
  })
})
