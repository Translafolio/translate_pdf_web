import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PDF_TOOLS_COPY } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import { usePdfSources } from '@/pages/tools/pdf/hooks/usePdfSources'
import * as counting from '@/shared/utils/pdf/countPdfPages'
import { makeFile } from '@support/factories'

const pdf = (name: string) => new File(['%PDF'], name, { type: 'application/pdf' })
const text = (name: string) => new File(['x'], name, { type: 'text/plain' })
const many = ({ multiple = false, countPages = false } = {}) => renderHook(() => usePdfSources({ multiple, countPages }))
const stored = (id: string) => makeFile({ id, page_count: 5 }) as never
const names = (sources: { file: File | { name: string } }[]) => sources.map((source) => source.file.name)

beforeEach(() => {
  let counter = 0
  vi.spyOn(crypto, 'randomUUID').mockImplementation(() => `id-${++counter}` as `${string}-${string}-${string}-${string}-${string}`)
})
afterEach(() => vi.restoreAllMocks())

describe('usePdfSources', () => {
  it('starts with no PDF, on uploads, with no problem', () => {
    const { result } = many()
    expect(result.current).toMatchObject({ kind: 'upload', sources: [], problem: null })
  })

  describe('uploads', () => {
    it('adds PDFs, leaving out the files that are not', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads([pdf('a.pdf'), text('notes.txt'), pdf('b.pdf')]))
      expect(names(result.current.sources)).toEqual(['a.pdf', 'b.pdf'])
      expect(result.current.problem).toBe(PDF_TOOLS_COPY.notPdf)
    })

    it('adds nothing when none is a PDF, and says so', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads([text('notes.txt')]))
      expect(result.current.sources).toEqual([])
      expect(result.current.problem).toBe(PDF_TOOLS_COPY.notPdf)
    })

    it('forgets the problem when the next files are fine', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads([text('notes.txt')]))
      act(() => result.current.addUploads([pdf('a.pdf')]))
      expect(result.current.problem).toBeNull()
    })

    it('has no page count when it does not count', () => {
      const count = vi.spyOn(counting, 'countPdfPages')
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads([pdf('a.pdf')]))
      expect(result.current.sources[0]).toMatchObject({ kind: 'upload', pageCount: null })
      expect(count).not.toHaveBeenCalled()
    })

    it('counts the pages, showing that it is counting until then', async () => {
      let answer: (count: number | null) => void = () => undefined
      vi.spyOn(counting, 'countPdfPages').mockReturnValue(new Promise((resolve) => (answer = resolve)))
      const { result } = many({ countPages: true })
      act(() => result.current.addUploads([pdf('a.pdf')]))
      expect(result.current.sources[0]).toMatchObject({ id: 'id-1', pageCount: 'counting' })
      await act(async () => answer(7))
      expect(result.current.sources[0]).toMatchObject({ id: 'id-1', pageCount: 7 })
    })

    it('has no page count when counting failed', async () => {
      vi.spyOn(counting, 'countPdfPages').mockResolvedValue(null)
      const { result } = many({ countPages: true })
      await act(async () => result.current.addUploads([pdf('a.pdf')]))
      expect(result.current.sources[0]?.pageCount).toBeNull()
    })

    it('counts only the file it was given, among several', async () => {
      const answers: Record<string, number> = { 'a.pdf': 3, 'b.pdf': 9 }
      vi.spyOn(counting, 'countPdfPages').mockImplementation(async (file) => answers[file.name] ?? null)
      const { result } = many({ multiple: true, countPages: true })
      await act(async () => result.current.addUploads([pdf('a.pdf'), pdf('b.pdf')]))
      expect(result.current.sources.map((source) => source.pageCount)).toEqual([3, 9])
    })

    it('does not count a file that was removed meanwhile', async () => {
      let answer: (count: number | null) => void = () => undefined
      vi.spyOn(counting, 'countPdfPages').mockReturnValue(new Promise((resolve) => (answer = resolve)))
      const { result } = many({ countPages: true })
      act(() => result.current.addUploads([pdf('a.pdf')]))
      act(() => result.current.remove('id-1'))
      await act(async () => answer(7))
      expect(result.current.sources).toEqual([])
    })
  })

  describe('a tool for one PDF', () => {
    it('keeps one PDF, and a new one replaces it', () => {
      const { result } = many()
      act(() => result.current.addUploads([pdf('a.pdf')]))
      act(() => result.current.addUploads([pdf('b.pdf')]))
      expect(names(result.current.sources)).toEqual(['b.pdf'])
    })

    it('takes only the first of several dropped', () => {
      const { result } = many()
      act(() => result.current.addUploads([pdf('a.pdf'), pdf('b.pdf')]))
      expect(names(result.current.sources)).toEqual(['a.pdf'])
    })

    it('remembers one of each kind, and uses the one that is showing', () => {
      const { result } = many()
      act(() => result.current.addUploads([pdf('a.pdf')]))
      act(() => result.current.addStored(stored('file-1')))
      expect(result.current.sources).toHaveLength(1)
      expect(result.current.sources[0]?.kind).toBe('upload')
      act(() => result.current.chooseKind('stored'))
      expect(result.current.kind).toBe('stored')
      expect(result.current.sources[0]).toMatchObject({ kind: 'stored', pageCount: 5 })
      act(() => result.current.chooseKind('upload'))
      expect(names(result.current.sources)).toEqual(['a.pdf'])
    })

    it('replaces a document of the account with another', () => {
      const { result } = many()
      act(() => result.current.chooseKind('stored'))
      act(() => result.current.addStored(stored('file-1')))
      act(() => result.current.addStored(stored('file-2')))
      expect(result.current.sources.map((source) => (source.file as { id: string }).id)).toEqual(['file-2'])
    })

    it('forgets the problem when the kind changes', () => {
      const { result } = many()
      act(() => result.current.addUploads([text('notes.txt')]))
      act(() => result.current.chooseKind('stored'))
      expect(result.current.problem).toBeNull()
    })
  })

  describe('a tool for several', () => {
    it('keeps them all, from both places, in order', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads([pdf('a.pdf')]))
      act(() => result.current.addStored(stored('file-1')))
      act(() => result.current.addUploads([pdf('b.pdf')]))
      expect(result.current.sources.map((source) => source.kind)).toEqual(['upload', 'stored', 'upload'])
    })

    it('takes at most 20, and says so', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads(Array.from({ length: 18 }, (_, index) => pdf(`${index}.pdf`))))
      act(() => result.current.addUploads([pdf('x.pdf'), pdf('y.pdf'), pdf('z.pdf')]))
      expect(result.current.sources).toHaveLength(20)
      expect(names(result.current.sources).slice(-2)).toEqual(['x.pdf', 'y.pdf'])
      expect(result.current.problem).toBe(PDF_TOOLS_COPY.tooManyFiles(20))
    })

    it('takes none past the 20th', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads(Array.from({ length: 20 }, (_, index) => pdf(`${index}.pdf`))))
      act(() => result.current.addUploads([pdf('x.pdf')]))
      expect(result.current.sources).toHaveLength(20)
      expect(result.current.problem).toBe(PDF_TOOLS_COPY.tooManyFiles(20))
    })

    it('forgets the problem of a document of the account, and when one is removed', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads([text('notes.txt')]))
      act(() => result.current.addStored(stored('file-1')))
      expect(result.current.problem).toBeNull()
      act(() => result.current.addUploads([text('notes.txt')]))
      act(() => result.current.remove('id-1'))
      expect(result.current.problem).toBeNull()
    })

    it('removes one, and moves one', () => {
      const { result } = many({ multiple: true })
      act(() => result.current.addUploads([pdf('a.pdf'), pdf('b.pdf'), pdf('c.pdf')]))
      act(() => result.current.move('id-1', 1))
      expect(names(result.current.sources)).toEqual(['b.pdf', 'a.pdf', 'c.pdf'])
      act(() => result.current.remove('id-3'))
      expect(names(result.current.sources)).toEqual(['b.pdf', 'a.pdf'])
    })
  })
})
