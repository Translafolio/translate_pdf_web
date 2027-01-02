vi.mock('@/pages/tools/pdf/components/PdfSourcePreview', () => ({ default: () => null }))
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'
import PdfToolFlow from '@/pages/tools/pdf/components/PdfToolFlow'
import { PDF_TOOLS, PDF_TOOLS_COPY } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import type { PdfSource, PdfToolId } from '@/pages/tools/pdf/models/pdfTool'
import { toolErrorMessage } from '@/pages/tools/utils/toolErrorMessage'
import { makeFile } from '@support/factories'

type Seen = {
  source?: { pdfs: unknown; multiple: boolean }
  option?: {
    tool: { id: string }
    settings: { text: string }
    pageCount: unknown
    error: string | null
    onChange: (settings: unknown) => void
  }
  result?: { file: File; note?: string; onUsed: () => void }
  sourcesOptions?: { multiple: boolean; countPages: boolean }
}
const { seen, pdfs, request, note } = vi.hoisted(() => ({
  seen: {} as Seen,
  pdfs: { sources: [] as unknown[] },
  request: vi.fn(),
  note: vi.fn(),
}))

vi.mock('@/pages/tools/pdf/hooks/usePdfSources', () => ({
  usePdfSources: (options: Seen['sourcesOptions']) => {
    seen.sourcesOptions = options
    return pdfs
  },
}))
vi.mock('@/pages/tools/pdf/utils/pdfToolRequest', () => ({ pdfToolRequest: request }))
vi.mock('@/pages/tools/pdf/utils/compressionNote', () => ({ compressionNote: note }))
vi.mock('@/pages/tools/pdf/components/SourceField', () => ({
  default: (props: NonNullable<Seen['source']>) => {
    seen.source = props
    return 'source-field '
  },
}))
vi.mock('@/pages/tools/pdf/components/ToolOptionField', () => ({
  default: (props: NonNullable<Seen['option']>) => {
    seen.option = props
    return 'option-field '
  },
}))
vi.mock('@/pages/tools/components/ToolResult', () => ({
  default: (props: NonNullable<Seen['result']> & { children: unknown }) => {
    seen.result = props
    return props.children
  },
}))

const tool = (id: PdfToolId) => PDF_TOOLS.find((candidate) => candidate.id === id)!
const upload = (name: string, pageCount: PdfSource['pageCount'] = 10, size = 100): PdfSource => ({
  id: name,
  kind: 'upload',
  file: new File(['x'.repeat(size)], name, { type: 'application/pdf' }),
  pageCount,
})
const stored = (id: string, name: string): PdfSource => ({
  id,
  kind: 'stored',
  file: makeFile({ id, name, page_count: 5, size_bytes: 4000 }) as never,
  pageCount: 5,
})
const guard = { markUnused: vi.fn(), markUsed: vi.fn(), leave: vi.fn((action: () => void) => action()) }
const onClose = vi.fn()
const send = vi.fn()
const show = (id: PdfToolId = 'extract') =>
  render(<PdfToolFlow tool={tool(id)} guard={guard as never} onClose={onClose} />)
const action = (id: PdfToolId = 'extract') => screen.getByRole('button', { name: tool(id).action })
const submit = (container: HTMLElement) => fireEvent.submit(container.querySelector('form') as HTMLFormElement)
const pdfBlob = () => new Blob(['result'], { type: 'application/pdf' })

beforeEach(() => {
  vi.clearAllMocks()
  for (const key of Object.keys(seen)) delete seen[key as keyof Seen]
  pdfs.sources = [upload('a.pdf')]
  send.mockResolvedValue(pdfBlob())
  request.mockImplementation(() => ({ send }))
  note.mockReturnValue('a note')
  guard.leave.mockImplementation((run: () => void) => run())
})

describe('PdfToolFlow', () => {
  describe('what it asks for', () => {
    it.each([
      ['merge', true, false],
      ['compress', false, false],
      ['split', false, true],
      ['rotate', false, true],
      ['reorder', false, true],
      ['extract', false, true],
    ] as const)('works on %s with several PDFs: %s, counting their pages: %s', (id, multiple, countPages) => {
      show(id)
      expect(seen.sourcesOptions).toEqual({ multiple, countPages })
    })

    it('shows the field for the PDFs, and the one for the tool’s setting', () => {
      show('split')
      expect(seen.source).toMatchObject({ pdfs, multiple: false })
      expect(seen.option?.tool).toBe(tool('split'))
    })

    it('shows the field for several PDFs when the tool takes them', () => {
      show('merge')
      expect(seen.source?.multiple).toBe(true)
    })

    it('says the files are sent to the server', () => {
      show()
      expect(screen.getByText(TOOL_RUN_COPY.privacy)).toBeInTheDocument()
    })

    it('hands the setting the page count of the first PDF, or none', () => {
      pdfs.sources = [upload('a.pdf', 7), upload('b.pdf', 9)]
      const { unmount } = show()
      expect(seen.option?.pageCount).toBe(7)
      unmount()
      pdfs.sources = []
      show()
      expect(seen.option?.pageCount).toBeNull()
    })

    it('takes the changes to the setting, and checks the request with them', () => {
      show()
      act(() => seen.option?.onChange({ text: '2-3', level: 'medium', angle: '90', turn: 'all' }))
      expect(seen.option?.settings.text).toBe('2-3')
      expect(request).toHaveBeenLastCalledWith('extract', pdfs.sources, expect.objectContaining({ text: '2-3' }))
    })

    it('starts with the settings empty', () => {
      show()
      expect(request).toHaveBeenCalledWith('extract', pdfs.sources, {
        text: '',
        level: 'medium',
        angle: '90',
        turn: 'all',
      })
    })
  })

  describe('being ready to run', () => {
    it('cannot run without a PDF', () => {
      pdfs.sources = []
      show()
      expect(action()).toBeDisabled()
    })

    it('can run with one PDF', () => {
      show()
      expect(action()).toBeEnabled()
    })

    it('needs two PDFs to merge', () => {
      pdfs.sources = [upload('a.pdf')]
      const { unmount } = show('merge')
      expect(action('merge')).toBeDisabled()
      unmount()
      pdfs.sources = [upload('a.pdf'), upload('b.pdf')]
      show('merge')
      expect(action('merge')).toBeEnabled()
    })

    it('cannot run while the pages are counted', () => {
      pdfs.sources = [upload('a.pdf', 'counting')]
      show()
      expect(action()).toBeDisabled()
    })
  })

  describe('what is wrong with the setting', () => {
    beforeEach(() => request.mockReturnValue({ error: 'Enter at least one page.' }))

    it('is not shown before it is submitted', () => {
      show()
      expect(seen.option?.error).toBeNull()
    })

    it('is shown once it is submitted, and nothing is sent', async () => {
      const { container } = show()
      submit(container)
      await waitFor(() => expect(seen.option?.error).toBe('Enter at least one page.'))
      expect(send).not.toHaveBeenCalled()
    })

    it('is not shown while the pages are counted', async () => {
      pdfs.sources = [upload('a.pdf', 'counting')]
      const { container } = show()
      submit(container)
      await waitFor(() => expect(seen.option?.error).toBeNull())
    })

    it('is shown at once for a PDF that cannot be reordered, since nothing typed can help', () => {
      pdfs.sources = [upload('a.pdf', null)]
      show('reorder')
      expect(seen.option?.error).toBe('Enter at least one page.')
    })

    it('is not shown at once for another tool whose PDF cannot be counted', () => {
      pdfs.sources = [upload('a.pdf', null)]
      show('extract')
      expect(seen.option?.error).toBeNull()
    })

    it('is not shown at once for a PDF that can be reordered', () => {
      show('reorder')
      expect(seen.option?.error).toBeNull()
    })

    it('shows nothing when the request is fine', async () => {
      request.mockImplementation(() => ({ send }))
      const { container } = show()
      submit(container)
      await waitFor(() => expect(send).toHaveBeenCalled())
      expect(seen.option?.error).toBeNull()
    })
  })

  describe('running', () => {
    it('sends the request, with the progress and the signal', async () => {
      const { container } = show()
      submit(container)
      await waitFor(() => expect(send).toHaveBeenCalledTimes(1))
      expect(send).toHaveBeenCalledWith({ signal: expect.any(AbortSignal), onProgress: expect.any(Function) })
    })

    it('does nothing without PDFs', () => {
      pdfs.sources = []
      const { container } = show()
      submit(container)
      expect(send).not.toHaveBeenCalled()
    })

    it('does nothing with one PDF to merge', () => {
      const { container } = show('merge')
      submit(container)
      expect(send).not.toHaveBeenCalled()
    })

    it('does nothing while the pages are counted', () => {
      pdfs.sources = [upload('a.pdf', 'counting')]
      const { container } = show()
      submit(container)
      expect(send).not.toHaveBeenCalled()
    })

    it('shows the progress, does not let the fields be used, and ignores a second submit', async () => {
      let report: (upload: { loaded: number; total: number }) => void = () => undefined
      send.mockImplementation((options: { onProgress: typeof report }) => {
        report = options.onProgress
        return new Promise(() => undefined)
      })
      const { container } = show()
      submit(container)
      expect(await screen.findByText(TOOL_RUN_COPY.working)).toBeInTheDocument()
      act(() => report({ loaded: 10, total: 40 }))
      expect(await screen.findByText('25%')).toBeInTheDocument()
      expect(screen.getByText(/source-field/).closest('[inert]')).not.toBeNull()
      submit(container)
      expect(send).toHaveBeenCalledTimes(1)
    })

    it('lets the fields be used when nothing runs', () => {
      show()
      expect(screen.getByText(/source-field/).closest('[inert]')).toBeNull()
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    })

    it('stops with Cancel, and stays in the form', async () => {
      let signal: AbortSignal | undefined
      send.mockImplementation((options: { signal: AbortSignal }) => {
        signal = options.signal
        return new Promise(() => undefined)
      })
      const { container } = show()
      submit(container)
      await screen.findByText(TOOL_RUN_COPY.working)
      await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.cancel }))
      expect(signal?.aborted).toBe(true)
      expect(onClose).not.toHaveBeenCalled()
      await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument())
    })

    it('closes with Cancel when nothing runs', async () => {
      show()
      await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.cancel }))
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('says it failed, and why', async () => {
      const error = new Error('offline')
      send.mockRejectedValue(error)
      const { container } = show()
      submit(container)
      expect(await screen.findByText(TOOL_RUN_COPY.failed)).toBeInTheDocument()
      expect(screen.getByText(toolErrorMessage(error, 1))).toBeInTheDocument()
      expect(guard.markUnused).not.toHaveBeenCalled()
    })

    it('counts all the PDFs for the failure of several', async () => {
      const error = new Error('offline')
      send.mockRejectedValue(error)
      pdfs.sources = [upload('a.pdf'), upload('b.pdf')]
      const { container } = show('merge')
      submit(container)
      expect(await screen.findByText(toolErrorMessage(error, 2))).toBeInTheDocument()
    })
  })

  describe('the result', () => {
    const makeResult = async (id: PdfToolId = 'extract') => {
      const { container } = show(id)
      submit(container)
      await screen.findByRole('button', { name: PDF_TOOLS_COPY.close })
    }

    it('is named after the first PDF, with the ending of the tool', async () => {
      pdfs.sources = [upload('book.pdf'), upload('b.pdf')]
      await makeResult('extract')
      expect(seen.result?.file.name).toBe('book-extract.pdf')
      expect(seen.result?.file.type).toBe('application/pdf')
    })

    it('says nobody used it yet', async () => {
      await makeResult()
      expect(guard.markUnused).toHaveBeenCalledTimes(1)
      expect(seen.result?.onUsed).toBe(guard.markUsed)
    })

    it('shows no form any more', async () => {
      await makeResult()
      expect(screen.queryByText(/source-field/)).not.toBeInTheDocument()
    })

    it('has no note, except for compressing', async () => {
      await makeResult('extract')
      expect(seen.result?.note).toBeUndefined()
      expect(note).not.toHaveBeenCalled()
    })

    it('says how much smaller a compressed upload is', async () => {
      pdfs.sources = [upload('a.pdf', null, 100)]
      send.mockResolvedValue(new Blob(['x'.repeat(40)], { type: 'application/pdf' }))
      await makeResult('compress')
      expect(note).toHaveBeenCalledWith(100, 40)
      expect(seen.result?.note).toBe('a note')
    })

    it('says how much smaller a compressed document of the account is', async () => {
      pdfs.sources = [stored('file-1', 'stored.pdf')]
      send.mockResolvedValue(new Blob(['x'.repeat(40)], { type: 'application/pdf' }))
      await makeResult('compress')
      expect(note).toHaveBeenCalledWith(4000, 40)
    })

    it('goes back to the form to run it again', async () => {
      await makeResult()
      await userEvent.click(screen.getByRole('button', { name: PDF_TOOLS_COPY.runAgain }))
      expect(guard.leave).toHaveBeenCalledTimes(1)
      expect(await screen.findByText(/source-field/)).toBeInTheDocument()
    })

    it('stays on the result when it is not agreed to discard it', async () => {
      guard.leave.mockImplementation(() => undefined)
      await makeResult()
      await userEvent.click(screen.getByRole('button', { name: PDF_TOOLS_COPY.runAgain }))
      expect(screen.queryByText(/source-field/)).not.toBeInTheDocument()
    })

    it('closes the tool', async () => {
      await makeResult()
      await userEvent.click(screen.getByRole('button', { name: PDF_TOOLS_COPY.close }))
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  it('shows the form again, not a result, when the PDFs are gone once it is done', async () => {
    const { container } = show()
    submit(container)
    await screen.findByRole('button', { name: PDF_TOOLS_COPY.close })
    pdfs.sources = []
    act(() => seen.option?.onChange({ text: '', level: 'medium', angle: '90', turn: 'all' }))
    expect(screen.queryByRole('button', { name: PDF_TOOLS_COPY.close })).not.toBeInTheDocument()
    expect(screen.getByText(/source-field/)).toBeInTheDocument()
  })
})
