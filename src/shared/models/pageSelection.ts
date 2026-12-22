import { z } from 'zod'
import { TRANSLATE_ERRORS } from '../constants/translateLabels'
import { MAX_PAGE_NUMBER, parsePageList, parsePageNumber } from '../utils/pageRange'

/** The form fields that choose pages: all of them, a range or a list. */
export const pageSelectionShape = {
  /** Pages of the chosen document, when known, so page numbers can be checked. */
  pageCount: z.number().int().positive().nullable(),
  pagesMode: z.enum(['all', 'range', 'list']),
  pageFrom: z.string(),
  pageTo: z.string(),
  pageList: z.string(),
}

type PageSelectionValues = z.infer<z.ZodObject<typeof pageSelectionShape>>

const LIST_ERRORS = {
  format: () => TRANSLATE_ERRORS.pageListFormat,
  too_low: () => TRANSLATE_ERRORS.pageTooLow,
  too_high: (maxPage: number) => TRANSLATE_ERRORS.pageTooHigh(maxPage),
}

type RangeValues = { pageFrom: string; pageTo: string }

/** One end of a range: a page that exists. */
const checkRangeEnd = (
  input: string,
  path: keyof RangeValues,
  maxPage: number,
  context: z.RefinementCtx,
): number | null => {
  const page = parsePageNumber(input)
  if (input.trim() === '') {
    const message = path === 'pageFrom' ? TRANSLATE_ERRORS.pageFromRequired : TRANSLATE_ERRORS.pageToRequired
    context.addIssue({ code: 'custom', path: [path], message })
    return null
  }
  if (page === null) {
    context.addIssue({ code: 'custom', path: [path], message: TRANSLATE_ERRORS.pageNumber })
    return null
  }
  if (page < 1) {
    context.addIssue({ code: 'custom', path: [path], message: TRANSLATE_ERRORS.pageTooLow })
    return null
  }
  if (page > maxPage) {
    context.addIssue({ code: 'custom', path: [path], message: TRANSLATE_ERRORS.pageTooHigh(maxPage) })
    return null
  }
  return page
}

const checkRange = (values: RangeValues, maxPage: number, context: z.RefinementCtx) => {
  const first = checkRangeEnd(values.pageFrom, 'pageFrom', maxPage, context)
  const last = checkRangeEnd(values.pageTo, 'pageTo', maxPage, context)
  if (first === null || last === null || last >= first) return
  context.addIssue({ code: 'custom', path: ['pageTo'], message: TRANSLATE_ERRORS.pageToBeforeFrom(first) })
}

const checkList = (input: string, maxPage: number, context: z.RefinementCtx) => {
  if (input.trim() === '') {
    context.addIssue({ code: 'custom', path: ['pageList'], message: TRANSLATE_ERRORS.pageListRequired })
    return
  }
  const parsed = parsePageList(input, maxPage)
  if ('error' in parsed) {
    context.addIssue({ code: 'custom', path: ['pageList'], message: LIST_ERRORS[parsed.error](maxPage) })
  }
}

/** Adds an issue to each page field that doesn't name pages of the document. */
export const checkPageSelection = (values: PageSelectionValues, context: z.RefinementCtx) => {
  const maxPage = values.pageCount ?? MAX_PAGE_NUMBER
  if (values.pagesMode === 'range') checkRange(values, maxPage, context)
  if (values.pagesMode === 'list') checkList(values.pageList, maxPage, context)
}
