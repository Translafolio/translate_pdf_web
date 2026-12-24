import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PAGE_TEXT_ERRORS } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import type { PdfSource, PdfToolSettings } from '@/pages/tools/pdf/models/pdfTool'
import { pdfToolRequest } from '@/pages/tools/pdf/utils/pdfToolRequest'
import * as sending from '@/shared/utils/tools/sendToolRequest'
import { makeFile } from '@support/factories'

const pdf = (name: string) => new File(['%PDF'], name, { type: 'application/pdf' })
const upload = (name: string, pageCount: PdfSource['pageCount'] = 10): PdfSource => ({ id: name, kind: 'upload', file: pdf(name), pageCount })
const stored = (id: string, pages = 5): PdfSource => ({ id, kind: 'stored', file: makeFile({ id, page_count: pages }), pageCount: pages })
const settings = (changes: Partial<PdfToolSettings> = {}): PdfToolSettings => ({ text: '', level: 'medium', angle: '90', turn: 'all', ...changes })

const send = vi.fn()
beforeEach(() => {
  send.mockReset().mockResolvedValue(new Blob(['result']))
  vi.spyOn(sending, 'sendToolRequest').mockImplementation(send)
})
afterEach(() => vi.restoreAllMocks())

const sendOf = async (request: ReturnType<typeof pdfToolRequest>, upload = {}) => {
  if ('error' in request) throw new Error(request.error)
  return request.send(upload)
}

describe('pdfToolRequest', () => {
  it('gives the blob the request gave back', async () => {
    const blob = await sendOf(pdfToolRequest('compress', [stored('file-2')], settings()))
    expect(await blob.text()).toBe('result')
  })

  it('passes the progress and the signal on', async () => {
    const options = { signal: new AbortController().signal, onProgress: vi.fn() }
    await sendOf(pdfToolRequest('compress', [stored('file-2')], settings()), options)
    expect(send).toHaveBeenCalledWith(expect.anything(), expect.anything(), expect.anything(), options)
  })

  describe('merge', () => {
    it('merges every input in order, sending only the uploads', async () => {
      await sendOf(pdfToolRequest('merge', [upload('a.pdf'), stored('file-2'), upload('b.pdf')], settings()))
      expect(send).toHaveBeenCalledWith(
        '/tools/merge',
        { inputs: [{ file_id: null }, { file_id: 'file-2' }, { file_id: null }] },
        [expect.objectContaining({ name: 'a.pdf' }), expect.objectContaining({ name: 'b.pdf' })],
        {},
      )
    })
  })

  describe('compress', () => {
    it('compresses with the level', async () => {
      await sendOf(pdfToolRequest('compress', [stored('file-2')], settings({ level: 'high' })))
      expect(send).toHaveBeenCalledWith('/tools/compress', { input: { file_id: 'file-2' }, level: 'high' }, [], {})
    })

    it('sends an upload as a file, with no id', async () => {
      await sendOf(pdfToolRequest('compress', [upload('a.pdf')], settings()))
      expect(send).toHaveBeenCalledWith('/tools/compress', { input: { file_id: null }, level: 'medium' }, [expect.objectContaining({ name: 'a.pdf' })], {})
    })

    it('has no input to read for a request without files', async () => {
      await sendOf(pdfToolRequest('compress', [], settings()))
      expect(send).toHaveBeenCalledWith('/tools/compress', { input: { file_id: null }, level: 'medium' }, [], {})
    })
  })

  describe('split', () => {
    it('splits by ranges', async () => {
      await sendOf(pdfToolRequest('split', [upload('a.pdf')], settings({ text: '1-2, 5' })))
      expect(send).toHaveBeenCalledWith('/tools/split', { input: { file_id: null }, ranges: [{ first: 1, last: 2 }, { first: 5, last: 5 }] }, expect.any(Array), {})
    })

    it('says what is wrong with the ranges, and sends nothing', () => {
      expect(pdfToolRequest('split', [upload('a.pdf')], settings({ text: '' }))).toEqual({ error: PAGE_TEXT_ERRORS.required })
      expect(pdfToolRequest('split', [upload('a.pdf', 3)], settings({ text: '1-4' }))).toEqual({ error: PAGE_TEXT_ERRORS.tooHigh(3) })
      expect(send).not.toHaveBeenCalled()
    })

    it('does not check against pages that are still being counted', async () => {
      await sendOf(pdfToolRequest('split', [upload('a.pdf', 'counting')], settings({ text: '1-50' })))
      expect(send).toHaveBeenCalledTimes(1)
    })
  })

  describe('rotate', () => {
    it('turns all the pages', async () => {
      await sendOf(pdfToolRequest('rotate', [upload('a.pdf')], settings({ angle: '270' })))
      expect(send).toHaveBeenCalledWith('/tools/rotate', { input: { file_id: null }, quarter_turns: 3, pages: null }, expect.any(Array), {})
    })

    it.each([['90', 1], ['180', 2], ['270', 3]] as const)('turns %s degrees as %i quarter turns', async (angle, turns) => {
      await sendOf(pdfToolRequest('rotate', [upload('a.pdf')], settings({ angle })))
      expect(send).toHaveBeenCalledWith('/tools/rotate', expect.objectContaining({ quarter_turns: turns }), expect.any(Array), {})
    })

    it('turns the pages that are listed', async () => {
      await sendOf(pdfToolRequest('rotate', [upload('a.pdf')], settings({ turn: 'some', text: '2, 4' })))
      expect(send).toHaveBeenCalledWith('/tools/rotate', { input: { file_id: null }, quarter_turns: 1, pages: [2, 4] }, expect.any(Array), {})
    })

    it('does not read the text when all the pages are turned', async () => {
      await sendOf(pdfToolRequest('rotate', [upload('a.pdf')], settings({ turn: 'all', text: 'not pages' })))
      expect(send).toHaveBeenCalledTimes(1)
    })

    it('asks for the pages when only some are turned', () => {
      expect(pdfToolRequest('rotate', [upload('a.pdf')], settings({ turn: 'some', text: '' }))).toEqual({ error: PAGE_TEXT_ERRORS.required })
    })
  })

  describe('reorder', () => {
    it('arranges the pages in the new order', async () => {
      await sendOf(pdfToolRequest('reorder', [upload('a.pdf', 3)], settings({ text: '3, 1-2' })))
      expect(send).toHaveBeenCalledWith('/tools/arrange', { input: { file_id: null }, pages: [3, 1, 2] }, expect.any(Array), {})
    })

    it('wants every page', () => {
      expect(pdfToolRequest('reorder', [upload('a.pdf', 3)], settings({ text: '1' }))).toEqual({ error: PAGE_TEXT_ERRORS.missing(2, '2–3') })
    })

    it('cannot reorder a PDF whose pages could not be counted', () => {
      expect(pdfToolRequest('reorder', [upload('a.pdf', null)], settings({ text: '1' }))).toEqual({ error: PAGE_TEXT_ERRORS.uncountable })
    })

    it('can reorder a PDF whose pages are still being counted', async () => {
      await sendOf(pdfToolRequest('reorder', [upload('a.pdf', 'counting')], settings({ text: '2, 1' })))
      expect(send).toHaveBeenCalledWith('/tools/arrange', expect.objectContaining({ pages: [2, 1] }), expect.any(Array), {})
    })
  })

  describe('extract', () => {
    it('arranges only the pages that are chosen', async () => {
      await sendOf(pdfToolRequest('extract', [upload('a.pdf', 10)], settings({ text: '7, 1-2' })))
      expect(send).toHaveBeenCalledWith('/tools/arrange', { input: { file_id: null }, pages: [7, 1, 2] }, expect.any(Array), {})
    })

    it('extracts even when the pages could not be counted', async () => {
      await sendOf(pdfToolRequest('extract', [upload('a.pdf', null)], settings({ text: '2' })))
      expect(send).toHaveBeenCalledWith('/tools/arrange', expect.objectContaining({ pages: [2] }), expect.any(Array), {})
    })

    it('says what is wrong with the pages', () => {
      expect(pdfToolRequest('extract', [upload('a.pdf', 10)], settings({ text: '1, 1' }))).toEqual({ error: PAGE_TEXT_ERRORS.repeated(1) })
    })
  })
})
