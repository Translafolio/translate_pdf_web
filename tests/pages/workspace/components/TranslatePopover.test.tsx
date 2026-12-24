import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TranslatePopover from '@/pages/workspace/components/TranslatePopover'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import type { PdfFile } from '@/shared/models/api'
import { translatePreferences } from '@/shared/utils/storage/translatePreferences'
import { makeFile } from '@support/factories'
import { renderPage } from '@support/renderPage'

type Pair = { source: string; target: string; onSourceChange: (code: string) => void; onTargetChange: (code: string) => void; sourceError?: string; targetError?: string }
const { start, seen } = vi.hoisted(() => ({ start: vi.fn(), seen: { pair: null as null | Pair } }))
vi.mock('@/shared/hooks/useJobActions', () => ({ useJobActions: () => ({ start }) }))
vi.mock('@/shared/components/translate/LanguagePairField', () => ({
  default: (props: Pair) => {
    seen.pair = props
    return `pair-${props.source}-${props.target}`
  },
}))

const file = makeFile({ id: 'file-1', page_count: 3 }) as PdfFile
const show = (page = 2, target: PdfFile = file) => renderPage(<TranslatePopover file={target} page={page} />, { path: '/documents/$fileId/view', url: '/documents/file-1/view' })
const open = async () => {
  await userEvent.click(screen.getByRole('button', { name: new RegExp(`^${WORKSPACE_COPY.translate}$`) }))
  return within(await screen.findByRole('dialog', { name: WORKSPACE_COPY.translatePopover }))
}
const entire = (popover: ReturnType<typeof within>) => popover.getByRole('button', { name: new RegExp(WORKSPACE_COPY.translateEntire) })
const current = (popover: ReturnType<typeof within>) => popover.getByRole('button', { name: new RegExp(WORKSPACE_COPY.translateCurrent) })

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  seen.pair = null
})

describe('TranslatePopover', () => {
  it('is a button that opens a popover', async () => {
    await show()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await open()
    expect(screen.getByRole('dialog', { name: WORKSPACE_COPY.translatePopover })).toBeInTheDocument()
  })

  it('offers the whole document and the current page, saying how many pages and which', async () => {
    await show(2)
    const popover = await open()
    expect(popover.getByText(WORKSPACE_COPY.translateEntireText(3))).toBeInTheDocument()
    expect(popover.getByText(WORKSPACE_COPY.translateCurrentText(2))).toBeInTheDocument()
  })

  it('says "1 page" for a single-page document', async () => {
    await show(1, makeFile({ id: 'file-1', page_count: 1 }) as PdfFile)
    const popover = await open()
    expect(popover.getByText(WORKSPACE_COPY.translateEntireText(1))).toHaveTextContent('All 1 page')
  })

  it('links to the full translate form for this document', async () => {
    await show()
    const popover = await open()
    expect(popover.getByRole('link', { name: WORKSPACE_COPY.moreOptions })).toHaveAttribute('href', '/translate?file=file-1')
  })

  describe('the languages', () => {
    it('start with the ones remembered', async () => {
      translatePreferences.set({ sourceLanguage: 'ja-JP', targetLanguage: 'en' })
      await show()
      await open()
      expect(seen.pair).toMatchObject({ source: 'ja-JP', target: 'en' })
    })

    it('start empty when none were remembered', async () => {
      await show()
      await open()
      expect(seen.pair).toMatchObject({ source: '', target: '' })
    })

    it('take the ones that are chosen', async () => {
      await show()
      await open()
      await vi.waitFor(() => expect(seen.pair).not.toBeNull())
      seen.pair?.onSourceChange('fr')
      await vi.waitFor(() => expect(seen.pair?.source).toBe('fr'))
      seen.pair?.onTargetChange('de')
      await vi.waitFor(() => expect(seen.pair).toMatchObject({ source: 'fr', target: 'de' }))
    })

    it('show no error before one is needed', async () => {
      await show()
      await open()
      expect(seen.pair?.sourceError).toBeUndefined()
      expect(seen.pair?.targetError).toBeUndefined()
    })
  })

  describe('translating', () => {
    beforeEach(() => translatePreferences.set({ sourceLanguage: 'ja-JP', targetLanguage: 'en' }))

    it('starts the whole document with the languages, and closes', async () => {
      await show()
      const popover = await open()
      await userEvent.click(entire(popover))
      expect(start).toHaveBeenCalledTimes(1)
      expect(start).toHaveBeenCalledWith({ kind: 'stored', file }, expect.objectContaining({ source_language: 'ja-JP', target_language: 'en', pages: null }))
      await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    })

    it('starts only the current page', async () => {
      await show(2)
      const popover = await open()
      await userEvent.click(current(popover))
      expect(start).toHaveBeenCalledWith({ kind: 'stored', file }, expect.objectContaining({ pages: [2] }))
    })

    it('remembers the languages for next time', async () => {
      await show()
      const popover = await open()
      seen.pair?.onTargetChange('de')
      await vi.waitFor(() => expect(seen.pair?.target).toBe('de'))
      await userEvent.click(entire(popover))
      expect(translatePreferences.get()).toMatchObject({ sourceLanguage: 'ja-JP', targetLanguage: 'de' })
    })
  })

  describe('without both languages', () => {
    it.each([
      ['neither', {}, true, true],
      ['no source', { targetLanguage: 'en' }, true, false],
      ['no target', { sourceLanguage: 'ja-JP' }, false, true],
    ])('asks for them first with %s, and starts nothing', async (_name, pair, sourceError, targetError) => {
      translatePreferences.set(pair as never)
      await show()
      const popover = await open()
      await userEvent.click(entire(popover))
      expect(start).not.toHaveBeenCalled()
      await vi.waitFor(() => expect(seen.pair?.sourceError !== undefined).toBe(sourceError))
      expect(seen.pair?.targetError !== undefined).toBe(targetError)
      expect(seen.pair?.sourceError ?? seen.pair?.targetError).toBe(WORKSPACE_COPY.chooseLanguages)
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('does the same for the current page', async () => {
      await show()
      const popover = await open()
      await userEvent.click(current(popover))
      expect(start).not.toHaveBeenCalled()
    })

    it('starts once both are chosen', async () => {
      await show()
      const popover = await open()
      await userEvent.click(entire(popover))
      seen.pair?.onSourceChange('ja-JP')
      seen.pair?.onTargetChange('en')
      await vi.waitFor(() => expect(seen.pair).toMatchObject({ source: 'ja-JP', target: 'en' }))
      await userEvent.click(entire(popover))
      expect(start).toHaveBeenCalledTimes(1)
    })
  })
})
