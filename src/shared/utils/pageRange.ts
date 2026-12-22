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

/** Parses "1, 4, 9" into [1, 4, 9]. `maxPage` is the document's last page, when known. */
export const parsePageList = (input: string, maxPage = MAX_PAGE_NUMBER): PageListResult => {
  const pages = new Set<number>()
  const parts = input.split(',').filter((part) => part.trim() !== '')
  for (const part of parts) {
    const page = parsePageNumber(part)
    if (page === null) return { error: 'format' }
    if (page < 1) return { error: 'too_low' }
    if (page > maxPage) return { error: 'too_high' }
    pages.add(page)
  }
  if (pages.size === 0) return { error: 'format' }
  return { pages: [...pages].sort((a, b) => a - b) }
}

type PageSelection = { pagesMode: 'all' | 'range' | 'list'; pageFrom: string; pageTo: string; pageList: string }

/** The pages a form asks for, or null for all of them. */
export const selectedPages = (values: PageSelection): number[] | null => {
  if (values.pagesMode === 'range') {
    const first = parsePageNumber(values.pageFrom)
    const last = parsePageNumber(values.pageTo)
    return first === null || last === null ? null : pagesBetween(first, last)
  }
  if (values.pagesMode === 'list') {
    const parsed = parsePageList(values.pageList)
    return 'pages' in parsed ? parsed.pages : null
  }
  return null
}
