import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import MoveButtons from '@/pages/tools/components/MoveButtons'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'

const show = (index: number, count = 3) => {
  const onMove = vi.fn()
  render(<MoveButtons name="a.png" index={index} count={count} onMove={onMove} />)
  return {
    onMove,
    up: screen.getByRole('button', { name: TOOL_RUN_COPY.moveUp('a.png') }),
    down: screen.getByRole('button', { name: TOOL_RUN_COPY.moveDown('a.png') }),
  }
}

describe('MoveButtons', () => {
  it('moves the item up or down from the middle', async () => {
    const { onMove, up, down } = show(1)
    await userEvent.click(up)
    expect(onMove).toHaveBeenLastCalledWith(-1)
    await userEvent.click(down)
    expect(onMove).toHaveBeenLastCalledWith(1)
    expect(up).toHaveAttribute('aria-disabled', 'false')
    expect(down).toHaveAttribute('aria-disabled', 'false')
  })

  it('cannot move the first item up, but keeps the button focusable', async () => {
    const { onMove, up, down } = show(0)
    expect(up).toHaveAttribute('aria-disabled', 'true')
    expect(up).toBeEnabled()
    await userEvent.click(up)
    expect(onMove).not.toHaveBeenCalled()
    await userEvent.click(down)
    expect(onMove).toHaveBeenCalledWith(1)
  })

  it('cannot move the last item down', async () => {
    const { onMove, up, down } = show(2)
    expect(down).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(down)
    expect(onMove).not.toHaveBeenCalled()
    await userEvent.click(up)
    expect(onMove).toHaveBeenCalledWith(-1)
  })

  it('cannot move an item that is alone', async () => {
    const { onMove, up, down } = show(0, 1)
    await userEvent.click(up)
    await userEvent.click(down)
    expect(onMove).not.toHaveBeenCalled()
  })
})
