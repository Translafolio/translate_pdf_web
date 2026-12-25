import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SourceField from '@/pages/tools/pdf/components/SourceField'
import { PDF_TOOLS_COPY } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import type { PdfSources } from '@/pages/tools/pdf/hooks/usePdfSources'
import type { PdfSource } from '@/pages/tools/pdf/models/pdfTool'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import { makeFile } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

const files = [makeFile({ id: 'file-1', name: 'stored.pdf', page_count: 12, size_bytes: 4000 }), makeFile({ id: 'file-2', name: 'other.pdf', page_count: 1, size_bytes: 1000 })]
const upload = (name: string, size = 4): PdfSource => ({ id: name, kind: 'upload', file: new File(['x'.repeat(size)], name, { type: 'application/pdf' }), pageCount: null })
const stored = (id: string, name: string): PdfSource => ({ id, kind: 'stored', file: makeFile({ id, name, page_count: 12, size_bytes: 4000 }) as never, pageCount: 12 })

const pdfs = (changes: Partial<PdfSources> = {}): PdfSources => ({
  kind: 'upload',
  chooseKind: vi.fn(),
  sources: [],
  problem: null,
  addUploads: vi.fn(),
  addStored: vi.fn(),
  remove: vi.fn(),
  move: vi.fn(),
  ...changes,
})
const show = (given: PdfSources, multiple: boolean) => renderPage(<SourceField pdfs={given} multiple={multiple} />, { path: '/tools/pdf' })
const input = (container: HTMLElement) => container.querySelector('input[type="file"]') as HTMLInputElement

beforeEach(() => mockGet({ '/files': { items: files, next_cursor: null } }))

describe('SourceField', () => {
  it('offers this device or the documents of the account, and says which', async () => {
    await show(pdfs({ kind: 'stored' }), false)
    expect(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceUpload })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting })).toBeChecked()
  })

  it('changes where the PDFs come from', async () => {
    const given = pdfs()
    await show(given, false)
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
    expect(given.chooseKind).toHaveBeenCalledWith('stored')
  })

  describe('for one PDF', () => {
    it('takes a PDF that is dropped', async () => {
      const given = pdfs()
      const { container } = await show(given, false)
      const file = new File(['%PDF'], 'a.pdf', { type: 'application/pdf' })
      fireEvent.change(input(container), { target: { files: [file] } })
      expect(given.addUploads).toHaveBeenCalledWith([file])
    })

    it('only takes PDFs, and one at a time', async () => {
      const { container } = await show(pdfs(), false)
      expect(input(container)).toHaveAttribute('accept', expect.stringContaining('pdf'))
      expect(input(container)).not.toHaveAttribute('multiple')
    })

    it('shows the PDF that was dropped, and removes it', async () => {
      const given = pdfs({ sources: [upload('a.pdf')] })
      await show(given, false)
      expect(screen.getByText('a.pdf')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.removeFile }))
      expect(given.remove).toHaveBeenCalledWith('a.pdf')
    })

    it('does not show a document of the account as the file that was dropped', async () => {
      await show(pdfs({ sources: [stored('file-1', 'stored.pdf')] }), false)
      expect(screen.queryByText('stored.pdf')).not.toBeInTheDocument()
    })

    it('shows what is wrong with the file', async () => {
      await show(pdfs({ problem: PDF_TOOLS_COPY.notPdf }), false)
      expect(screen.getByText(PDF_TOOLS_COPY.notPdf)).toBeInTheDocument()
    })

    it('picks a document of the account', async () => {
      const given = pdfs({ kind: 'stored' })
      await show(given, false)
      await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
      await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
      await userEvent.click(await screen.findByRole('option', { name: /stored\.pdf/ }))
      expect(given.addStored).toHaveBeenCalledWith(expect.objectContaining({ id: 'file-1' }))
    })

    it('shows the document that was picked', async () => {
      await show(pdfs({ kind: 'stored', sources: [stored('file-1', 'stored.pdf')] }), false)
      await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toHaveTextContent('stored.pdf'))
    })

    it('shows no document as picked when only a file was dropped', async () => {
      await show(pdfs({ kind: 'stored', sources: [upload('a.pdf')] }), false)
      await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
      expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).not.toHaveTextContent('a.pdf')
    })

    it('does not load the documents while uploading', async () => {
      const get = mockGet({ '/files': { items: files, next_cursor: null } })
      await show(pdfs(), false)
      expect(get).not.toHaveBeenCalledWith('/files', expect.anything())
    })
  })

  describe('for several PDFs', () => {
    it('takes several PDFs that are dropped', async () => {
      const given = pdfs()
      const { container } = await show(given, true)
      expect(screen.getByText(PDF_TOOLS_COPY.dropTitleMany)).toBeInTheDocument()
      expect(input(container)).toHaveAttribute('multiple')
      const dropped = [new File(['%PDF'], 'a.pdf', { type: 'application/pdf' }), new File(['%PDF'], 'b.pdf', { type: 'application/pdf' })]
      fireEvent.change(input(container), { target: { files: dropped } })
      expect(given.addUploads).toHaveBeenCalledWith(dropped)
    })

    it('adds documents of the account, one after the other', async () => {
      const given = pdfs({ kind: 'stored', sources: [stored('file-9', 'chosen.pdf')] })
      await show(given, true)
      await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
      expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).not.toHaveTextContent('chosen.pdf')
      await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
      await userEvent.click(await screen.findByRole('option', { name: /other\.pdf/ }))
      expect(given.addStored).toHaveBeenCalledWith(expect.objectContaining({ id: 'file-2' }))
    })

    it('shows no list while there are no PDFs', async () => {
      await show(pdfs(), true)
      expect(screen.queryByRole('list', { name: PDF_TOOLS_COPY.files })).not.toBeInTheDocument()
    })

    it('lists the PDFs in order, with what each is', async () => {
      await show(pdfs({ sources: [upload('a.pdf', 2048), stored('file-1', 'stored.pdf')] }), true)
      const list = screen.getByRole('list', { name: PDF_TOOLS_COPY.files })
      const items = within(list).getAllByRole('listitem')
      expect(items).toHaveLength(2)
      expect(items[0]).toHaveTextContent('a.pdf')
      expect(items[0]).toHaveTextContent('2.0 KB')
      expect(items[1]).toHaveTextContent('stored.pdf')
      expect(items[1]).toHaveTextContent('12 pages · 3.9 KB')
    })

    it('moves and removes a PDF', async () => {
      const given = pdfs({ sources: [upload('a.pdf'), upload('b.pdf')] })
      await show(given, true)
      await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.moveDown('a.pdf') }))
      expect(given.move).toHaveBeenCalledWith('a.pdf', 1)
      await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.moveUp('b.pdf') }))
      expect(given.move).toHaveBeenCalledWith('b.pdf', -1)
      await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.remove('b.pdf') }))
      expect(given.remove).toHaveBeenCalledWith('b.pdf')
    })

    it('shows what is wrong with the files that were dropped', async () => {
      await show(pdfs({ problem: PDF_TOOLS_COPY.notPdf }), true)
      expect(screen.getByText(PDF_TOOLS_COPY.notPdf)).toBeInTheDocument()
    })

    it('shows no problem when there is none', async () => {
      await show(pdfs(), true)
      expect(screen.queryByText(PDF_TOOLS_COPY.notPdf)).not.toBeInTheDocument()
    })
  })
})
