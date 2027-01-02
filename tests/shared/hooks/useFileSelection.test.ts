import { act, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { useFileSelection } from '@/shared/hooks/useFileSelection'
import { makeFile } from '@support/factories'

it('retains queue order and uses the latest files after moves or deletion', () => {
  const first = makeFile({ id: 'a' })
  const second = makeFile({ id: 'b' })
  const { result, rerender } = renderHook(useFileSelection, { initialProps: [first, second] })
  act(() => {
    result.current.toggleSelected(second, true)
    result.current.toggleSelected(first, true)
  })
  expect(result.current.selectedFiles).toEqual([second, first])
  const moved = { ...first, folder_id: 'books' }
  rerender([moved])
  expect(result.current.selectedFiles).toEqual([moved])
  act(() => result.current.toggleSelected(moved, false))
  expect(result.current.selectedIds.size).toBe(0)
  act(() => result.current.clear())
  rerender([first, second])
  expect(result.current.selectedFiles).toEqual([])
})
