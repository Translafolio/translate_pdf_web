import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import * as pdfjs from '@/shared/utils/pdf/pdfjs'
vi.mock('@/shared/components/pdf/PdfPage', () => ({ default: () => null }))
import ExtractForm from '@/pages/tools/ocr/components/ExtractForm'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { PdfFile } from '@/shared/models/api'
import { makeFile } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

type Start = { start: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn>; stage: unknown; failure: unknown }
const { starting, seen } = vi.hoisted(() => ({
  starting: {} as Start,
  seen: {} as {
    language?: { value: string; error?: string; onValueChange: (code: string) => void }
    progress?: { stage: unknown }
    failure?: { failure: unknown }
    advanced?: { control: unknown }
  },
}))
vi.mock('@/pages/tools/ocr/hooks/useStartExtraction', () => ({ useStartExtraction: () => starting }))
vi.mock('@/pages/tools/ocr/components/LanguageField', () => ({
  default: (props: NonNullable<typeof seen.language>) => {
    seen.language = props
    return 'language-field '
  },
}))
vi.mock('@/pages/tools/ocr/components/StartProgress', () => ({
  default: (props: { stage: unknown }) => {
    seen.progress = props
    return 'start-progress '
  },
}))
vi.mock('@/pages/tools/ocr/components/StartFailureAlert', () => ({
  default: (props: { failure: unknown }) => {
    seen.failure = props
    return 'start-failure '
  },
}))
vi.mock('@/pages/tools/ocr/components/AdvancedExtraction', () => ({
  default: (props: { control: unknown }) => {
    seen.advanced = props
    return 'advanced-extraction '
  },
}))

const stored = makeFile({ id: 'file-1', name: 'stored.pdf', page_count: 12 }) as PdfFile
const list = (items: unknown[]) => ({ items, next_cursor: null })
const pdf = (name = 'book.pdf') => new File(['%PDF'], name, { type: 'application/pdf' })
const picture = (name = 'scan.png') => new File(['x'], name, { type: 'image/png' })

const routes = (changes: Parameters<typeof mockGet>[0] = {}) =>
  mockGet({
    '/files': list([stored, makeFile({ id: 'file-2', name: 'other.pdf', page_count: 1 })]),
    '/llm-settings': { id: 'settings' },
    ...changes,
  })
const show = (file: PdfFile | null = null) => renderPage(<ExtractForm stored={file} />, { path: '/tools/ocr' })
const form = () => screen.getByRole('form', { name: OCR_COPY.form })
const input = () => form().querySelector('input[type="file"]') as HTMLInputElement
const drop = (...files: File[]) => fireEvent.change(input(), { target: { files } })
const submit = () => screen.getByRole('button', { name: OCR_COPY.submit })
const chooseLanguage = (code = 'ja-JP') =>
  act(() => {
    seen.language?.onValueChange(code)
  })

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  for (const key of Object.keys(seen)) delete seen[key as keyof typeof seen]
  Object.assign(starting, { start: vi.fn().mockResolvedValue(null), cancel: vi.fn(), stage: null, failure: null })
  routes()
})

describe('ExtractForm', () => {
  it('is a form that starts empty, with a new file as the source', async () => {
    await show()
    expect(form()).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: OCR_COPY.newFile })).toBeChecked()
    expect(screen.getByText(OCR_COPY.savedPdf)).toBeInTheDocument()
    expect(seen.language?.value).toBe('')
  })

  it('starts with the language that was used before', async () => {
    localStorage.setItem('translafolio.ocr.language', 'en')
    await show()
    expect(seen.language?.value).toBe('en')
  })

  it('takes the language that is chosen', async () => {
    await show()
    chooseLanguage('en')
    await waitFor(() => expect(seen.language?.value).toBe('en'))
  })

  it('asks for a file and a language', async () => {
    await show()
    await userEvent.click(submit())
    expect(await screen.findByText('Choose a PDF or a picture.')).toBeInTheDocument()
    await waitFor(() => expect(seen.language?.error).toBe('Choose the language of the text.'))
    expect(starting.start).not.toHaveBeenCalled()
  })

  it('refuses a file that is neither a PDF nor a picture', async () => {
    await show()
    drop(new File(['x'], 'notes.txt', { type: 'text/plain' }))
    await userEvent.click(submit())
    expect(await screen.findByText('Only PDF, PNG, JPEG and WebP files can be read.')).toBeInTheDocument()
  })

  it('counts the pages of a local PDF for page selection', async () => {
    vi.spyOn(pdfjs, 'pdfJs').mockResolvedValue({
      getDocument: () => ({ promise: Promise.resolve({ numPages: 7 }), destroy: vi.fn() }),
    } as never)
    await show()
    drop(pdf())
    expect(await screen.findByText(TRANSLATE_LABELS.pageCountHint(7))).toBeInTheDocument()
  })

  it('takes PDFs and pictures', async () => {
    await show()
    expect(input()).toHaveAttribute('accept', 'application/pdf,.pdf,image/png,image/jpeg,image/webp')
  })

  it('shows a chosen PDF, and lets it be removed', async () => {
    await show()
    drop(pdf())
    expect(await screen.findByText('book.pdf')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Pages to include' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.removeFile }))
    expect(screen.queryByText('book.pdf')).not.toBeInTheDocument()
  })

  it('hides the pages for a picture, and says it becomes a PDF', async () => {
    await show()
    drop(picture())
    expect(await screen.findByText(OCR_COPY.savedPicture)).toBeInTheDocument()
    expect(screen.queryByText(OCR_COPY.savedPdf)).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Pages to include' })).not.toBeInTheDocument()
  })

  it('offers the pages: all, a range, or a list', async () => {
    await show()
    expect(screen.getByRole('textbox', { name: 'Pages to skip' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Pages to include' })).toBeInTheDocument()
  })

  it('chooses the document type and the quality', async () => {
    await show()
    await userEvent.click(screen.getByRole('radio', { name: 'Manga' }))
    expect(screen.getByRole('radio', { name: 'Manga' })).toBeChecked()
    const quality = screen.getByRole('slider', { name: OCR_COPY.quality })
    quality.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(quality).toHaveAttribute('aria-valuenow', '3')
  })

  it('gives the advanced options the form to change', async () => {
    await show()
    expect(seen.advanced?.control).toBeDefined()
    expect(screen.getByText(/advanced-extraction/)).toBeInTheDocument()
  })

  describe('the model', () => {
    const useModel = async () => {
      await userEvent.click(screen.getByRole('combobox', { name: TRANSLATE_LABELS.ocrEngine }))
      await userEvent.click(await screen.findByRole('option', { name: /model/i }))
    }

    it('needs saved settings when the model reads the pages', async () => {
      routes({ '/llm-settings': new Failure(404, 'not_found') })
      await show()
      expect(screen.queryByText(TRANSLATE_LABELS.settingsTitle)).not.toBeInTheDocument()
      await useModel()
      expect(await screen.findByText(TRANSLATE_LABELS.settingsTitle)).toBeInTheDocument()
      expect(screen.getByText(OCR_COPY.settingsText)).toBeInTheDocument()
      expect(submit()).toBeDisabled()
    })

    it('needs nothing more once the settings are saved', async () => {
      await show()
      await useModel()
      await waitFor(() => expect(submit()).toBeEnabled())
      expect(screen.queryByText(TRANSLATE_LABELS.settingsTitle)).not.toBeInTheDocument()
    })

    it('does not need them for the other engines', async () => {
      routes({ '/llm-settings': new Failure(404, 'not_found') })
      await show()
      expect(submit()).toBeEnabled()
    })
  })

  describe('one of the documents', () => {
    const useStored = async () => {
      await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
      await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
      await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
      await userEvent.click(await screen.findByRole('option', { name: /stored\.pdf/ }))
    }

    it('asks to choose one', async () => {
      await show()
      await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
      await userEvent.click(submit())
      expect(await screen.findByText('Choose one of your documents.')).toBeInTheDocument()
    })

    it('says the list of documents could not load', async () => {
      routes({ '/files': new Failure(500) })
      await show()
      await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
      expect(await screen.findByText(TRANSLATE_LABELS.existingFailed)).toBeInTheDocument()
    })

    it('uses its page count, and forgets it going back to a new file', async () => {
      await show()
      await useStored()
      expect(screen.getByRole('textbox', { name: 'Pages to include' })).toHaveAttribute('placeholder', 'All pages')
      expect(screen.getByText(TRANSLATE_LABELS.pageCountHint(12))).toBeInTheDocument()
      await userEvent.click(screen.getByRole('radio', { name: OCR_COPY.newFile }))
      expect(screen.queryByText(TRANSLATE_LABELS.pageCountHint(12))).not.toBeInTheDocument()
      await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
      expect(await screen.findByText(TRANSLATE_LABELS.pageCountHint(12))).toBeInTheDocument()
    })

    it('starts with the document that was given chosen', async () => {
      await show(stored)
      expect(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting })).toBeChecked()
      expect(screen.getByRole('textbox', { name: 'Pages to include' })).toHaveAttribute('placeholder', 'All pages')
    })

    it('reads it without uploading anything', async () => {
      await show()
      await useStored()
      chooseLanguage('ja-JP')
      await userEvent.click(submit())
      await waitFor(() => expect(starting.start).toHaveBeenCalledTimes(1))
      expect(starting.start).toHaveBeenCalledWith('file-1', {
        language: 'ja-JP',
        document_type: 'document',
        ocr_engine: 'rapidocr',
        ocr_quality: 'medium',
        pages: null,
        no_cache: false,
      })
    })
  })

  describe('starting', () => {
    const fill = async (file = pdf()) => {
      drop(file)
      await screen.findByText(file.name)
      chooseLanguage('ja-JP')
    }

    it('starts reading the file, and remembers the language', async () => {
      await show()
      await fill()
      await userEvent.click(submit())
      await waitFor(() => expect(starting.start).toHaveBeenCalledTimes(1))
      const [file, options] = starting.start.mock.calls[0] ?? []
      expect(file).toMatchObject({ name: 'book.pdf' })
      expect(options).toMatchObject({ language: 'ja-JP', pages: null })
      expect(localStorage.getItem('translafolio.ocr.language')).toBe('ja-JP')
    })

    it('reads a list of pages', async () => {
      await show()
      await fill()
      await userEvent.type(screen.getByRole('textbox', { name: 'Pages to include' }), '2, 1')
      await userEvent.click(submit())
      await waitFor(() => expect(starting.start).toHaveBeenCalledTimes(1))
      expect(starting.start.mock.calls[0]?.[1]).toMatchObject({ pages: [1, 2] })
    })

    it('reads a picture without pages', async () => {
      await show()
      await fill(picture())
      await userEvent.click(submit())
      await waitFor(() => expect(starting.start).toHaveBeenCalledTimes(1))
      expect(starting.start.mock.calls[0]?.[0]).toMatchObject({ name: 'scan.png' })
      expect(starting.start.mock.calls[0]?.[1]).toMatchObject({ pages: null })
    })

    it('does nothing more when it started', async () => {
      await show()
      await fill()
      await userEvent.click(submit())
      await waitFor(() => expect(starting.start).toHaveBeenCalled())
      expect(screen.getByRole('radio', { name: OCR_COPY.newFile })).toBeChecked()
    })

    it('does nothing more when it failed with nothing stored', async () => {
      starting.start.mockResolvedValue({ error: new Error('offline'), stored: null })
      await show()
      await fill()
      await userEvent.click(submit())
      await waitFor(() => expect(starting.start).toHaveBeenCalled())
      expect(screen.getByRole('radio', { name: OCR_COPY.newFile })).toBeChecked()
      expect(screen.getByText('book.pdf')).toBeInTheDocument()
    })

    it('chooses the document that was stored, so it is not sent again', async () => {
      starting.start.mockResolvedValue({
        error: new Error('offline'),
        stored: makeFile({ id: 'file-1', name: 'stored.pdf', page_count: 12 }),
      })
      await show()
      await fill()
      await userEvent.click(submit())
      await waitFor(() => expect(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting })).toBeChecked())
      starting.start.mockResolvedValue(null)
      await userEvent.click(submit())
      await waitFor(() => expect(starting.start).toHaveBeenCalledTimes(2))
      expect(starting.start).toHaveBeenLastCalledWith('file-1', expect.objectContaining({ language: 'ja-JP' }))
    })

    it('shows what is under way, and does not let the fields be used', async () => {
      starting.stage = { name: 'uploading', share: 0.5 }
      await show()
      expect(seen.progress?.stage).toEqual({ name: 'uploading', share: 0.5 })
      expect(screen.getByText(/start-progress/)).toBeInTheDocument()
      expect(within(form()).getByRole('radio', { name: OCR_COPY.newFile }).closest('[inert]')).not.toBeNull()
      expect(submit()).toBeDisabled()
    })

    it('lets the fields be used when nothing is under way', async () => {
      await show()
      expect(screen.queryByText(/start-progress/)).not.toBeInTheDocument()
      expect(within(form()).getByRole('radio', { name: OCR_COPY.newFile }).closest('[inert]')).toBeNull()
    })

    it.each([{ name: 'uploading', share: 0 }, { name: 'converting' }])('cancels while it is %j', async (stage) => {
      starting.stage = stage
      await show()
      await userEvent.click(screen.getByRole('button', { name: OCR_COPY.cancel }))
      expect(starting.cancel).toHaveBeenCalledTimes(1)
    })

    it('cannot cancel once it is starting', async () => {
      starting.stage = { name: 'starting' }
      await show()
      expect(screen.queryByRole('button', { name: OCR_COPY.cancel })).not.toBeInTheDocument()
    })

    it('has nothing to cancel when nothing is under way', async () => {
      await show()
      expect(screen.queryByRole('button', { name: OCR_COPY.cancel })).not.toBeInTheDocument()
    })

    it('says why it failed', async () => {
      starting.failure = { error: new Error('offline'), stored: null }
      await show()
      expect(seen.failure?.failure).toBe(starting.failure)
      expect(screen.getByText(/start-failure/)).toBeInTheDocument()
    })

    it('does not show the failure while it tries again', async () => {
      starting.failure = { error: new Error('offline'), stored: null }
      starting.stage = { name: 'starting' }
      await show()
      expect(screen.queryByText(/start-failure/)).not.toBeInTheDocument()
    })

    it('shows no failure when there is none', async () => {
      await show()
      expect(screen.queryByText(/start-failure/)).not.toBeInTheDocument()
    })
  })
})
