import { afterEach, it, expect, vi } from 'vitest'
import { makeFile } from '@support/factories'
import {
  FILE_DRAG_TYPE,
  readDraggedFile,
  readDraggedFiles,
  startFileDrag,
  writeDraggedFile,
  writeDraggedFiles,
} from '@/shared/utils/files/fileDrag'

const transfer = (data: string) => ({ types: [FILE_DRAG_TYPE], getData: () => data }) as unknown as DataTransfer

afterEach(() => {
  vi.useRealTimers()
})

it('sends only the owner-scoped file and folder references', () => {
  const setData = vi.fn()
  const drag = { setData } as unknown as DataTransfer
  writeDraggedFile(drag, makeFile({ id: 'doc', folder_id: 'books' }))
  expect(drag.effectAllowed).toBe('move')
  expect(setData.mock.calls[0][0]).toBe(FILE_DRAG_TYPE)
  expect(readDraggedFile(transfer(setData.mock.calls[0][1]))).toEqual({ id: 'doc', folderId: 'books' })
  expect(readDraggedFile(transfer('{"id":"doc","folderId":null}'))).toEqual({ id: 'doc', folderId: null })
})

it('writes and reads a deduplicated group of selected files', () => {
  const first = makeFile({ id: 'one', folder_id: 'books' })
  const second = makeFile({ id: 'two', folder_id: null })
  const setData = vi.fn()
  const drag = { setData } as unknown as DataTransfer
  writeDraggedFiles(drag, [first, second, first])
  expect(setData).toHaveBeenCalledWith(
    FILE_DRAG_TYPE,
    JSON.stringify({ files: [{ id: 'one', folderId: 'books' }, { id: 'two', folderId: null }] }),
  )
  expect(
    readDraggedFiles(
      transfer(JSON.stringify({ files: [{ id: 'one', folderId: 'books' }, { id: 'two', folderId: null }] })),
    ),
  ).toEqual([{ id: 'one', folderId: 'books' }, { id: 'two', folderId: null }])
  expect(
    readDraggedFiles(
      transfer('{"files":[{"id":"one","folderId":"books"},{"id":"one","folderId":null}]}'),
    ),
  ).toEqual([{ id: 'one', folderId: null }])
})

it('uses a compact drag image and groups selected files only when the dragged file is selected', () => {
  vi.useFakeTimers()
  const first = makeFile({ id: 'one', name: 'one.pdf', folder_id: 'books' })
  const second = makeFile({ id: 'two', name: 'two.pdf', folder_id: 'books' })
  const setData = vi.fn()
  const setDragImage = vi.fn()
  const drag = { setData, setDragImage, effectAllowed: 'none' } as unknown as DataTransfer

  startFileDrag(drag, first, [first, second])
  expect(setData).toHaveBeenCalledWith(
    FILE_DRAG_TYPE,
    JSON.stringify({ files: [{ id: 'one', folderId: 'books' }, { id: 'two', folderId: 'books' }] }),
  )
  const [ghost, x, y] = setDragImage.mock.calls[0]
  expect(x).toBe(16)
  expect(y).toBe(20)
  expect(ghost).toHaveTextContent('2 selected')
  expect(ghost).toHaveStyle({ height: '42px', maxWidth: '240px' })
  expect(ghost.parentElement).toBe(document.body)
  vi.runOnlyPendingTimers()
  expect(ghost.parentElement).toBeNull()

  startFileDrag(drag, first, [second])
  expect(setData).toHaveBeenLastCalledWith(FILE_DRAG_TYPE, JSON.stringify({ id: 'one', folderId: 'books' }))
  expect(setDragImage.mock.calls[1][0]).toHaveTextContent('one.pdf')
  vi.runOnlyPendingTimers()
})

it('ignores external payloads and malformed references', () => {
  expect(readDraggedFile({ types: ['Files'] } as unknown as DataTransfer)).toBeNull()
  expect(readDraggedFiles({ types: ['Files'] } as unknown as DataTransfer)).toEqual([])
  for (const value of [
    'invalid',
    'true',
    'null',
    '[]',
    '{}',
    '{"id":""}',
    '{"id":"x","folderId":3}',
    '{"files":[]}',
    '{"files":[{"id":"ok","folderId":null},{}]}',
  ]) {
    expect(readDraggedFile(transfer(value))).toBeNull()
    expect(readDraggedFiles(transfer(value))).toEqual([])
  }
})
