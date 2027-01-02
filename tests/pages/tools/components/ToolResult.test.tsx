import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ToolResult from '@/pages/tools/components/ToolResult'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import * as downloads from '@/shared/utils/api/downloadPdf'
import * as uploads from '@/shared/utils/api/uploadPdf'
import { makeFile } from '@support/factories'
import { renderPage } from '@support/renderPage'

vi.mock('@/pages/tools/pdf/components/PdfSourcePreview', () => ({ default: () => 'PDF preview' }))

const pdf = new File(['pdf'], 'a.pdf', { type: 'application/pdf' })
const zip = new File(['zip'], 'a.zip', { type: 'application/zip' })
const show = (file: File = pdf, note?: string) => {
  const onUsed = vi.fn()
  return renderPage(
    <ToolResult file={file} note={note} onUsed={onUsed}>
      <button type="button">Start again</button>
    </ToolResult>,
    { path: '/tools/pdf' },
  ).then((result) => ({ ...result, onUsed }))
}

beforeEach(() => useDroppedPdf.getState().setFile(null))
afterEach(() => vi.restoreAllMocks())

describe('ToolResult', () => {
  it('shows the PDF with its size, and takes the focus', async () => {
    await show()
    const result = screen.getByRole('region', { name: TOOL_RUN_COPY.pdfReady })
    expect(result).toHaveFocus()
    expect(screen.getByText('a.pdf')).toBeInTheDocument()
    expect(screen.getByText('3 B')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start again' })).toBeInTheDocument()
  })

  it.each([false, true])('continues directly to OCR, previously saved: %s', async (alreadySaved) => {
    const store = vi.spyOn(uploads, 'storePdf').mockResolvedValue({ file: makeFile({ id: 'file-9' }), isNew: true })
    const { router, onUsed } = await show()
    if (alreadySaved) await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.save }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue to OCR' }))
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/tools/ocr'))
    expect(router.state.location.search).toEqual({ file: 'file-9' })
    expect(store).toHaveBeenCalledTimes(1)
    expect(onUsed).toHaveBeenCalled()
  })

  it('shows a note about the result', async () => {
    await show(pdf, '20% smaller')
    expect(screen.getByText('20% smaller')).toBeInTheDocument()
  })

  it('downloads the result, and says it was used', async () => {
    const save = vi.spyOn(downloads, 'saveBlob').mockImplementation(() => undefined)
    const { onUsed } = await show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.download }))
    expect(save).toHaveBeenCalledWith(pdf, 'a.pdf')
    expect(onUsed).toHaveBeenCalledTimes(1)
  })

  it('offers only the download for a ZIP', async () => {
    await show(zip)
    expect(screen.getByRole('region', { name: TOOL_RUN_COPY.zipReady })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: TOOL_RUN_COPY.download })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: TOOL_RUN_COPY.save })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: TOOL_RUN_COPY.translate })).not.toBeInTheDocument()
  })

  it('saves it as a document, links to it, and says it was used', async () => {
    const store = vi.spyOn(uploads, 'storePdf').mockResolvedValue({ file: makeFile({ id: 'file-9' }), isNew: true })
    const { onUsed } = await show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.save }))
    expect(await screen.findByText(TOOL_RUN_COPY.saved)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: TOOL_RUN_COPY.open })).toHaveAttribute('href', '/documents/file-9')
    expect(screen.getByRole('button', { name: TOOL_RUN_COPY.save })).toBeDisabled()
    expect(store).toHaveBeenCalledTimes(1)
    expect(onUsed).toHaveBeenCalledTimes(1)
  })

  it('says when the PDF was already a document', async () => {
    vi.spyOn(uploads, 'storePdf').mockResolvedValue({ file: makeFile({ id: 'file-9' }), isNew: false })
    await show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.save }))
    expect(await screen.findByText(TOOL_RUN_COPY.alreadySaved)).toBeInTheDocument()
  })

  it('says when saving failed, does not count it as used, and lets it be tried again', async () => {
    const store = vi
      .spyOn(uploads, 'storePdf')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ file: makeFile({ id: 'file-9' }), isNew: true })
    const { onUsed } = await show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.save }))
    expect(await screen.findByText(TOOL_RUN_COPY.saveFailed)).toBeInTheDocument()
    expect(onUsed).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.save }))
    expect(await screen.findByText(TOOL_RUN_COPY.saved)).toBeInTheDocument()
    expect(store).toHaveBeenCalledTimes(2)
    expect(onUsed).toHaveBeenCalledTimes(1)
  })

  it('sends it to translate, and says it was used', async () => {
    const { router, onUsed } = await show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.translate }))
    expect(onUsed).toHaveBeenCalledTimes(1)
    expect(useDroppedPdf.getState().file).toBe(pdf)
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
  })
})
