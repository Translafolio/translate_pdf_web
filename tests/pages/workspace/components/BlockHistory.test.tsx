import { render, screen, fireEvent } from '@testing-library/react'
import { expect, vi, it } from 'vitest'
import { apiOk, apiFailed, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { makeBlock } from '@support/factories'
import BlockHistory from '@/pages/workspace/components/BlockHistory'

const show = (revert = vi.fn()) => {
  const { wrapper } = createQueryWrapper()
  const restore = vi.fn()
  render(<BlockHistory runId="run-1" block={makeBlock(3, 2)} restore={restore} revert={revert} locked={false} />, {
    wrapper,
  })
  fireEvent.click(screen.getByText('Edit history'))
  return restore
}

it('restores a selected prior value through the normal editor', async () => {
  const get = spyApi('GET').mockReturnValue(
    apiOk([{ translated_text: 'Old text', replaced_at: '2026-03-19T13:22:05Z' }]),
  )
  const restore = show()
  expect(screen.getByRole('status')).toBeVisible()
  expect(await screen.findByText('Old text')).toBeVisible()
  expect(get.mock.calls[0][1].params.path).toEqual({ run_id: 'run-1', page: 3, block_id: 'b3-2' })
  fireEvent.click(screen.getByText('Restore this text'))
  expect(restore).toHaveBeenCalledWith('Old text')
  expect(screen.getByText('Edit history')).toHaveAttribute('aria-expanded', 'false')
})
it('can retry and distinguishes an empty history', async () => {
  spyApi('GET').mockReturnValueOnce(apiFailed(500)).mockReturnValue(apiOk([]))
  show()
  fireEvent.click(await screen.findByText('Retry edit history'))
  expect(await screen.findByText(/No earlier versions/)).toBeVisible()
})

it.each(['', 'x'.repeat(10_001)])('uses revert for machine output outside the edit limits (%#)', async (text) => {
  spyApi('GET').mockReturnValue(apiOk([{ translated_text: text, replaced_at: '2026-03-19T13:22:05Z' }]))
  const revert = vi.fn()
  const restore = show(revert)
  fireEvent.click(await screen.findByText('Restore this text'))
  expect(revert).toHaveBeenCalledOnce()
  expect(restore).not.toHaveBeenCalled()
})
