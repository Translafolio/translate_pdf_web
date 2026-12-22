import type { SplitOptions } from '../../../../shared/models/api'
import { formatPageList } from '../../../../shared/utils/formatPageList'
import { MAX_PAGE_NUMBER, pagesBetween } from '../../../../shared/utils/pageRange'
import { PAGE_TEXT_ERRORS } from '../constants/pdfToolsCopy'

type PageRange = SplitOptions['ranges'][number]
type Parsed<T> = T | { error: string }

const MAX_RANGES = 100
/** "7", or "2-5" with a hyphen or a dash. */
const PAGE_OR_RANGE = /^(\d+)(?:\s*[-–]\s*(\d+))?$/

const parseRange = (part: string, pageCount: number | null): Parsed<PageRange> => {
  const match = PAGE_OR_RANGE.exec(part)
  if (!match) return { error: PAGE_TEXT_ERRORS.format }
  const first = Number(match[1])
  const last = Number(match[2] ?? match[1])
  if (first < 1 || last < 1) return { error: PAGE_TEXT_ERRORS.tooLow }
  if (last < first) return { error: PAGE_TEXT_ERRORS.backwards(first, last) }
  if (pageCount !== null && last > pageCount) return { error: PAGE_TEXT_ERRORS.tooHigh(pageCount) }
  if (last > MAX_PAGE_NUMBER) return { error: PAGE_TEXT_ERRORS.overLimit(MAX_PAGE_NUMBER) }
  return { first, last }
}

const parseAll = (text: string, pageCount: number | null): Parsed<{ ranges: PageRange[] }> => {
  const parts = text
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '')
  if (parts.length === 0) return { error: PAGE_TEXT_ERRORS.required }
  const ranges: PageRange[] = []
  for (const part of parts) {
    const range = parseRange(part, pageCount)
    if ('error' in range) return range
    ranges.push(range)
  }
  return { ranges }
}

/** "1-4, 5-9, 10" → one range for each part. `pageCount` is null when it isn't known. */
export const parseRanges = (text: string, pageCount: number | null): Parsed<{ ranges: PageRange[] }> => {
  const parsed = parseAll(text, pageCount)
  if ('error' in parsed || parsed.ranges.length <= MAX_RANGES) return parsed
  return { error: PAGE_TEXT_ERRORS.tooManyRanges(MAX_RANGES, parsed.ranges.length) }
}

/** "7, 1-3" → [7, 1, 2, 3]: the pages as they were written, each at most once. */
export const parsePages = (text: string, pageCount: number | null): Parsed<{ pages: number[] }> => {
  const parsed = parseAll(text, pageCount)
  if ('error' in parsed) return parsed
  const pages = new Set<number>()
  for (const { first, last } of parsed.ranges) {
    for (const page of pagesBetween(first, last)) {
      if (pages.has(page)) return { error: PAGE_TEXT_ERRORS.repeated(page) }
      pages.add(page)
    }
  }
  return { pages: [...pages] }
}

/** Like `parsePages`, but no page may be missing. Without a page count, gaps are still found. */
export const parseOrder = (text: string, pageCount: number | null): Parsed<{ pages: number[] }> => {
  const parsed = parsePages(text, pageCount)
  if ('error' in parsed) return parsed
  const given = new Set(parsed.pages)
  const missing = pagesBetween(1, pageCount ?? Math.max(...parsed.pages)).filter((page) => !given.has(page))
  if (missing.length === 0) return parsed
  return { error: PAGE_TEXT_ERRORS.missing(missing.length, formatPageList(missing)) }
}
