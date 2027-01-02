/** The API accepts at most this many pages, numbered up to this value (RunOptions.pages). */
export const MAX_PAGE_NUMBER = 1500

export type PageListResult = { pages: number[] } | { error: 'format' | 'too_low' | 'too_high' }

const PAGE_NUMBER = /^\d+$/

/** "7" → 7; anything other than a whole number → null. */
export const parsePageNumber = (input: string): number | null => {
  const text = input.trim()
  return PAGE_NUMBER.test(text) ? Number(text) : null
}

/** Every page from `first` to `last`, both included. */
export const pagesBetween = (first: number, last: number): number[] =>
  Array.from({ length: Math.max(last - first + 1, 0) }, (_, index) => first + index)

/** Accept single pages and inclusive ranges in either field. */
export const parsePageList = (input: string, maxPage = MAX_PAGE_NUMBER): PageListResult => {
  const pages = new Set<number>()
  for (const part of input.split(',')) {
    if (!part.trim()) continue
    const ends = part.split(/[-–—/]/)
    const first = parsePageNumber(ends[0])
    const last = parsePageNumber(ends[1] ?? ends[0])
    if (ends.length > 2 || first === null || last === null || first > last) return { error: 'format' }
    if (first < 1) return { error: 'too_low' }
    if (last > maxPage) return { error: 'too_high' }
    for (let page = first; page <= last; page++) pages.add(page)
  }
  if (pages.size === 0) return { error: 'format' }
  return { pages: [...pages].sort((a, b) => a - b) }
}

export type PageSelection = { pageList: string; skipPages: string; pageCount: number | null }
type Selection =
  | { pages: number[] | null }
  | { field: 'pageList' | 'skipPages'; error: 'format' | 'too_low' | 'too_high' | 'unknown' | 'empty' }

export const resolvePages = ({ pageList, skipPages, pageCount }: PageSelection): Selection => {
  const limit = Math.min(pageCount ?? MAX_PAGE_NUMBER, MAX_PAGE_NUMBER)
  const included = pageList.trim() ? parsePageList(pageList, limit) : { pages: null }
  if ('error' in included) return { field: 'pageList', error: included.error }
  if (!skipPages.trim()) return included
  const excluded = parsePageList(skipPages, limit)
  if ('error' in excluded) return { field: 'skipPages', error: excluded.error }
  if (!included.pages && (!pageCount || pageCount > MAX_PAGE_NUMBER)) return { field: 'skipPages', error: 'unknown' }
  const skip = new Set(excluded.pages)
  const pages = (included.pages ?? pagesBetween(1, limit)).filter((page) => !skip.has(page))
  return pages.length ? { pages } : { field: 'skipPages', error: 'empty' }
}

export const selectedPages = (values: PageSelection): number[] | null => {
  const result = resolvePages(values)
  if ('error' in result) throw new RangeError(result.error)
  return result.pages
}
