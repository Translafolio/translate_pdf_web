import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useWorkspaceDocuments } from '@/pages/workspace/hooks/useWorkspaceDocuments'
import type { PdfFile } from '@/shared/models/api'
import { completedRun, makeFile, makeRun } from '@support/factories'

type Pdf = { document: object | null; error: unknown; isLoading: boolean; download: { loaded: number; total: number | null } | null }
const { state, calls } = vi.hoisted(() => ({
  state: {
    original: {} as Pdf,
    translated: {} as Pdf,
    thumbnail: null as string | null,
    imageAspect: null as number | null,
    pdfAspect: null as number | null,
  },
  calls: { original: [] as unknown[][], translated: [] as unknown[][], thumbnail: [] as unknown[][], pdfAspect: [] as unknown[][], imageAspect: [] as unknown[][] },
}))

vi.mock('@/shared/hooks/usePdfDocument', () => ({
  usePdfDocument: (...args: unknown[]) => {
    calls.original.push(args)
    return state.original
  },
}))
vi.mock('@/pages/workspace/hooks/useTranslatedPdf', () => ({
  useTranslatedPdf: (...args: unknown[]) => {
    calls.translated.push(args)
    return state.translated
  },
}))
vi.mock('@/shared/hooks/useThumbnail', () => ({
  useThumbnail: (...args: unknown[]) => {
    calls.thumbnail.push(args)
    return { data: state.thumbnail }
  },
}))
vi.mock('@/shared/hooks/useImageAspect', () => ({
  useImageAspect: (...args: unknown[]) => {
    calls.imageAspect.push(args)
    return state.imageAspect
  },
}))
vi.mock('@/shared/hooks/usePdfAspect', () => ({
  usePdfAspect: (...args: unknown[]) => {
    calls.pdfAspect.push(args)
    return state.pdfAspect
  },
}))

const document = (name: string): Pdf => ({ document: { name }, error: null, isLoading: false, download: null })
const file = makeFile({ id: 'file-1', page_count: 4 }) as PdfFile
const openFile = (run = completedRun() as ReturnType<typeof completedRun> | null, view: 'original' | 'translated' | 'split' = 'split', attempt = 0) =>
  renderHook(() => useWorkspaceDocuments(file, run, view, attempt)).result.current

beforeEach(() => {
  for (const list of Object.values(calls)) list.length = 0
  Object.assign(state, { original: document('original'), translated: document('translated'), thumbnail: null, imageAspect: null, pdfAspect: null })
})

describe('useWorkspaceDocuments', () => {
  it('opens the original PDF of the file, for each attempt', () => {
    openFile(completedRun(), 'split', 3)
    expect(calls.original[0]).toEqual(['/files/file-1/content', '3'])
  })

  it('gives the open original and translated PDFs', () => {
    expect(openFile()).toMatchObject({ original: { name: 'original' }, translated: { name: 'translated' } })
  })

  it('gives no PDF while they are not open', () => {
    state.original = { document: null, error: null, isLoading: true, download: null }
    state.translated = { document: null, error: null, isLoading: true, download: null }
    expect(openFile()).toMatchObject({ original: null, translated: null })
  })

  it('opens the translated PDF of the run, except in the original view', () => {
    const run = completedRun()
    openFile(run, 'split', 2)
    expect(calls.translated[0]).toEqual([run, true, 2])
    openFile(run, 'translated', 2)
    expect(calls.translated.at(-1)).toEqual([run, true, 2])
    openFile(run, 'original', 2)
    expect(calls.translated.at(-1)).toEqual([run, false, 2])
  })

  it('has nothing translated without a run', () => {
    const documents = openFile(null)
    expect(calls.translated[0]).toEqual([null, true, 0])
    expect(documents.translatedPage.size).toBe(0)
  })

  describe('which page is which', () => {
    it('numbers the translated pages of a whole run like the original', () => {
      expect([...openFile(completedRun()).translatedPage]).toEqual([[1, 1], [2, 2], [3, 3], [4, 4]])
    })

    it('numbers the pages of a partial run from 1, by their original numbers', () => {
      const run = makeRun({ status: 'completed', options: { ...makeRun().options, pages: [4, 2] } })
      expect([...openFile(run).translatedPage]).toEqual([[2, 1], [4, 2]])
    })
  })

  describe('the preview of page 1', () => {
    it('is the picture the server has, while the PDF loads', () => {
      state.thumbnail = 'blob:page-1'
      state.original = { document: null, error: null, isLoading: true, download: null }
      expect(openFile().preview).toBe('blob:page-1')
      expect(calls.thumbnail[0]).toEqual([file, true])
    })

    it('waits for the thumbnail only while the PDF is loading', () => {
      openFile()
      expect(calls.thumbnail[0]).toEqual([file, false])
    })

    it('is nothing when there is no picture', () => {
      state.thumbnail = undefined as never
      expect(openFile().preview).toBeNull()
    })
  })

  describe('the aspect', () => {
    it('is the first page of the PDF, when it is open', () => {
      state.pdfAspect = 1.4
      state.imageAspect = 1.5
      expect(openFile().aspect).toBe(1.4)
    })

    it('is the preview’s until the PDF is open', () => {
      state.thumbnail = 'blob:page-1'
      state.imageAspect = 1.5
      expect(openFile().aspect).toBe(1.5)
      expect(calls.imageAspect[0]).toEqual(['blob:page-1'])
    })

    it('is nothing when neither is known', () => {
      expect(openFile().aspect).toBeNull()
    })

    it('reads the aspect of the open original', () => {
      openFile()
      expect(calls.pdfAspect[0]).toEqual([state.original.document])
    })
  })

  describe('what is still arriving', () => {
    it('is nothing when both PDFs are open', () => {
      expect(openFile().download).toBeNull()
    })

    it('is the sum of the two', () => {
      state.original = { ...document('o'), download: { loaded: 1, total: 10 } }
      state.translated = { ...document('t'), download: { loaded: 2, total: 20 } }
      expect(openFile().download).toEqual({ loaded: 3, total: 30 })
    })

    it('leaves out the original in the translated view', () => {
      state.original = { ...document('o'), download: { loaded: 1, total: 10 } }
      state.translated = { ...document('t'), download: { loaded: 2, total: 20 } }
      expect(openFile(completedRun(), 'translated').download).toEqual({ loaded: 2, total: 20 })
    })
  })

  describe('what went wrong opening them', () => {
    it('is nothing when both are fine', () => {
      expect(openFile().openError).toBeNull()
    })

    it('is the original’s error first', () => {
      state.original = { ...document('o'), error: new Error('original') }
      state.translated = { ...document('t'), error: new Error('translated') }
      expect(openFile().openError).toEqual(new Error('original'))
    })

    it('is the translated one’s when the original is fine', () => {
      state.translated = { ...document('t'), error: new Error('translated') }
      expect(openFile().openError).toEqual(new Error('translated'))
    })
  })
})
