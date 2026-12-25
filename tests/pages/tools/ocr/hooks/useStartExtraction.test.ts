import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useStartExtraction } from '@/pages/tools/ocr/hooks/useStartExtraction'
import * as pictures from '@/pages/tools/ocr/utils/pictures'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import * as uploads from '@/shared/utils/api/uploadPdf'
import type { PdfFile } from '@/shared/models/api'
import { makeFile } from '@support/factories'
import { createQueryWrapper } from '@support/queryWrapper'

const { create } = vi.hoisted(() => ({ create: vi.fn() }))
vi.mock('@/pages/tools/ocr/hooks/useCreateExtraction', () => ({ useCreateExtraction: () => ({ mutateAsync: create }) }))

afterEach(() => {
  vi.restoreAllMocks()
  create.mockReset()
})

const options = { language: 'fr', document_type: 'document', ocr_engine: 'rapidocr', ocr_quality: 'medium', pages: null, no_cache: false } as const
const stored = makeFile({ id: 'file-9' }) as PdfFile
const pdf = new File(['x'], 'a.pdf', { type: 'application/pdf' })
const picture = new File(['x'], 'a.png', { type: 'image/png' })
const setup = () => {
  const { wrapper, queryClient } = createQueryWrapper()
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  return { ...renderHook(() => useStartExtraction(), { wrapper }), invalidate }
}
const abortError = () => new DOMException('stopped', 'AbortError')

describe('useStartExtraction', () => {
  it('starts with nothing under way', () => {
    const { result } = setup()
    expect(result.current).toMatchObject({ stage: null, failure: null })
  })

  describe('a document of the account', () => {
    it('starts reading it without uploading anything', async () => {
      create.mockResolvedValue(undefined)
      const upload = vi.spyOn(uploads, 'uploadPdf')
      const { result, invalidate } = setup()
      let failed: unknown
      await act(async () => {
        failed = await result.current.start('file-1', options)
      })
      expect(failed).toBeNull()
      expect(upload).not.toHaveBeenCalled()
      expect(invalidate).not.toHaveBeenCalled()
      expect(create).toHaveBeenCalledWith({ fileId: 'file-1', options, signal: expect.any(AbortSignal) })
      expect(result.current).toMatchObject({ stage: null, failure: null })
    })

    it('says it is starting while it waits', async () => {
      let open: () => void = () => undefined
      create.mockReturnValue(new Promise<void>((resolve) => (open = resolve)))
      const { result } = setup()
      let done: Promise<unknown> = Promise.resolve()
      act(() => void (done = result.current.start('file-1', options)))
      expect(result.current.stage).toEqual({ name: 'starting' })
      await act(async () => {
        open()
        await done
      })
      expect(result.current.stage).toBeNull()
    })

    it('gives why it failed, with nothing stored', async () => {
      const error = new Error('refused')
      create.mockRejectedValue(error)
      const { result } = setup()
      let failed: unknown
      await act(async () => {
        failed = await result.current.start('file-1', options)
      })
      expect(failed).toEqual({ error, stored: null })
      expect(result.current.failure).toEqual({ error, stored: null })
      expect(result.current.stage).toBeNull()
    })
  })

  describe('a new file', () => {
    it('uploads it, reloads the documents, then starts reading the stored one', async () => {
      const upload = vi.spyOn(uploads, 'uploadPdf').mockResolvedValue(stored)
      create.mockResolvedValue(undefined)
      const { result, invalidate } = setup()
      await act(async () => void (await result.current.start(pdf, options)))
      expect(upload).toHaveBeenCalledWith(pdf, { signal: expect.any(AbortSignal), onProgress: expect.any(Function) })
      expect(invalidate).toHaveBeenCalledWith({ queryKey: queryKeys.files })
      expect(create).toHaveBeenCalledWith({ fileId: 'file-9', options, signal: expect.any(AbortSignal) })
    })

    it('shows how much is uploaded', async () => {
      let progress: (upload: { loaded: number; total: number }) => void = () => undefined
      let finish: (file: PdfFile) => void = () => undefined
      vi.spyOn(uploads, 'uploadPdf').mockImplementation((_file, given) => {
        progress = given?.onProgress as typeof progress
        return new Promise((resolve) => (finish = resolve))
      })
      create.mockResolvedValue(undefined)
      const { result } = setup()
      let done: Promise<unknown> = Promise.resolve()
      act(() => void (done = result.current.start(pdf, options)))
      expect(result.current.stage).toEqual({ name: 'uploading', share: 0 })
      act(() => progress({ loaded: 1, total: 4 }))
      expect(result.current.stage).toEqual({ name: 'uploading', share: 0.25 })
      act(() => progress({ loaded: 0, total: 0 }))
      expect(result.current.stage).toEqual({ name: 'uploading', share: 0 })
      await act(async () => {
        finish(stored)
        await done
      })
    })

    it('says the upload failed, with nothing stored', async () => {
      const error = new Error('too big')
      vi.spyOn(uploads, 'uploadPdf').mockRejectedValue(error)
      const { result } = setup()
      await act(async () => void (await result.current.start(pdf, options)))
      expect(result.current.failure).toEqual({ error, stored: null })
      expect(create).not.toHaveBeenCalled()
    })

    it('gives the stored file when reading failed after the upload', async () => {
      const error = new Error('refused')
      vi.spyOn(uploads, 'uploadPdf').mockResolvedValue(stored)
      create.mockRejectedValue(error)
      const { result } = setup()
      await act(async () => void (await result.current.start(pdf, options)))
      expect(result.current.failure).toEqual({ error, stored })
    })

    it('makes a PDF of a picture first', async () => {
      const converted = new File(['x'], 'a.pdf', { type: 'application/pdf' })
      const convert = vi.spyOn(pictures, 'pictureToPdf').mockResolvedValue(converted)
      const upload = vi.spyOn(uploads, 'uploadPdf').mockResolvedValue(stored)
      create.mockResolvedValue(undefined)
      const { result } = setup()
      await act(async () => void (await result.current.start(picture, options)))
      expect(convert).toHaveBeenCalledWith(picture, expect.any(AbortSignal))
      expect(upload).toHaveBeenCalledWith(converted, expect.anything())
    })

    it('says it is converting a picture', async () => {
      let finish: (file: File) => void = () => undefined
      vi.spyOn(pictures, 'pictureToPdf').mockReturnValue(new Promise((resolve) => (finish = resolve)))
      vi.spyOn(uploads, 'uploadPdf').mockResolvedValue(stored)
      create.mockResolvedValue(undefined)
      const { result } = setup()
      let done: Promise<unknown> = Promise.resolve()
      act(() => void (done = result.current.start(picture, options)))
      expect(result.current.stage).toEqual({ name: 'converting' })
      await act(async () => {
        finish(pdf)
        await done
      })
    })

    it('does not convert a PDF', async () => {
      const convert = vi.spyOn(pictures, 'pictureToPdf')
      vi.spyOn(uploads, 'uploadPdf').mockResolvedValue(stored)
      create.mockResolvedValue(undefined)
      const { result } = setup()
      await act(async () => void (await result.current.start(pdf, options)))
      expect(convert).not.toHaveBeenCalled()
    })
  })

  describe('canceling', () => {
    it('stops the upload, and says nothing went wrong', async () => {
      let signal: AbortSignal | undefined
      vi.spyOn(uploads, 'uploadPdf').mockImplementation((_file, given) => {
        signal = given?.signal
        return new Promise((_resolve, reject) => signal?.addEventListener('abort', () => reject(abortError())))
      })
      const { result } = setup()
      let failed: unknown = 'unset'
      let done: Promise<unknown> = Promise.resolve()
      act(() => void (done = result.current.start(pdf, options).then((value) => (failed = value))))
      act(() => result.current.cancel())
      await act(async () => void (await done))
      expect(signal?.aborted).toBe(true)
      expect(failed).toBeNull()
      expect(result.current).toMatchObject({ stage: null, failure: null })
      expect(create).not.toHaveBeenCalled()
    })

    it('has nothing to stop before starting', () => {
      const { result } = setup()
      expect(() => result.current.cancel()).not.toThrow()
    })

    it('stops what is under way when the page is left', async () => {
      let signal: AbortSignal | undefined
      vi.spyOn(uploads, 'uploadPdf').mockImplementation((_file, given) => {
        signal = given?.signal
        return new Promise((_resolve, reject) => signal?.addEventListener('abort', () => reject(abortError())))
      })
      const { result, unmount } = setup()
      act(() => void result.current.start(pdf, options))
      unmount()
      expect(signal?.aborted).toBe(true)
    })

    it('has nothing to stop when the page is left before starting', () => {
      const { unmount } = setup()
      expect(() => unmount()).not.toThrow()
    })
  })

  it('forgets the last failure when it starts again', async () => {
    create.mockRejectedValueOnce(new Error('refused')).mockResolvedValue(undefined)
    const { result } = setup()
    await act(async () => void (await result.current.start('file-1', options)))
    expect(result.current.failure).not.toBeNull()
    await act(async () => void (await result.current.start('file-1', options)))
    expect(result.current.failure).toBeNull()
  })
})
