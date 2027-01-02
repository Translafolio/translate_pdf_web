import { z } from 'zod'
import { TRANSLATE_ERRORS } from '../constants/translateLabels'
import { MAX_PAGE_NUMBER, resolvePages, type PageSelection } from '../utils/pageRange'

export const pageSelectionShape = {
  pageCount: z.number().int().positive().nullable(),
  pageList: z.string(),
  skipPages: z.string(),
}

export const checkPageSelection = (values: PageSelection, context: z.RefinementCtx) => {
  const selection = resolvePages(values)
  if ('pages' in selection) return
  const messages = {
    format: TRANSLATE_ERRORS.pageListFormat,
    too_low: TRANSLATE_ERRORS.pageTooLow,
    too_high: TRANSLATE_ERRORS.pageTooHigh(Math.min(values.pageCount ?? MAX_PAGE_NUMBER, MAX_PAGE_NUMBER)),
    unknown: 'To skip pages, enter the pages to include or choose a readable PDF with up to 1,500 pages.',
    empty: 'Leave at least one page selected.',
  }
  context.addIssue({ code: 'custom', path: [selection.field], message: messages[selection.error] })
}
