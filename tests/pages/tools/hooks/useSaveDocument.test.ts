import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSaveDocument } from '@/pages/tools/hooks/useSaveDocument'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import * as uploads from '@/shared/utils/api/uploadPdf'
import { makeFile } from '@support/factories'
import { createQueryWrapper } from '@support/queryWrapper'

afterEach(() => vi.restoreAllMocks())

const pdf = new File(['x'], 'a.pdf', { type: 'application/pdf' })

describe('useSaveDocument', () => {
  it('calls the continuation with the stored document', async () => {
    const stored = { file: makeFile({ id: 'file-9' }), isNew: true }
    vi.spyOn(uploads, 'storePdf').mockResolvedValue(stored)
    const { result } = renderHook(() => useSaveDocument(), { wrapper: createQueryWrapper().wrapper })
    const onStored = vi.fn()
    await act(async () => {
      await result.current.save(pdf, onStored)
    })
    expect(onStored).toHaveBeenCalledWith(stored)
  })

  it('starts idle', () => {
    const { result } = renderHook(() => useSaveDocument(), { wrapper: createQueryWrapper().wrapper })
    expect(result.current.state).toEqual({ status: 'idle' })
  })

  it('stores the file, keeps what it stored and reloads the documents', async () => {
    const stored = { file: makeFile({ id: 'file-9' }), isNew: true }
    const store = vi.spyOn(uploads, 'storePdf').mockResolvedValue(stored)
    const { wrapper, queryClient } = createQueryWrapper()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useSaveDocument(), { wrapper })
    let saved: boolean | undefined
    await act(async () => {
      saved = await result.current.save(pdf)
    })
    expect(saved).toBe(true)
    expect(store).toHaveBeenCalledWith(pdf)
    expect(result.current.state).toEqual({ status: 'saved', stored })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.files })
  })

  it('says it is saving until the file is stored', async () => {
    let finish = () => {}
    vi.spyOn(uploads, 'storePdf').mockImplementation(
      () => new Promise((resolve) => (finish = () => resolve({ file: makeFile(), isNew: true }))),
    )
    const { result } = renderHook(() => useSaveDocument(), { wrapper: createQueryWrapper().wrapper })
    act(() => void result.current.save(pdf))
    expect(result.current.state).toEqual({ status: 'saving' })
    await act(async () => finish())
    expect(result.current.state.status).toBe('saved')
  })

  it('keeps why it failed, and reloads nothing', async () => {
    const error = new Error('offline')
    vi.spyOn(uploads, 'storePdf').mockRejectedValue(error)
    const { wrapper, queryClient } = createQueryWrapper()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    const { result } = renderHook(() => useSaveDocument(), { wrapper })
    let saved: boolean | undefined
    await act(async () => {
      saved = await result.current.save(pdf)
    })
    expect(saved).toBe(false)
    expect(result.current.state).toEqual({ status: 'failed', error })
    expect(invalidate).not.toHaveBeenCalled()
  })
})
