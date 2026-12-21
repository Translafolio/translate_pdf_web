import type { StorageSort } from '../../../app/searchParams'
import type { PdfFile } from '../../../shared/models/api'
import { normalizeSearch } from '../../../shared/utils/search/matchOptions'

type Compare = (a: PdfFile, b: PdfFile) => number

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

const COMPARE: Record<StorageSort, Compare> = {
  largest: (a, b) => b.size_bytes - a.size_bytes,
  smallest: (a, b) => a.size_bytes - b.size_bytes,
  newest: (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  oldest: (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  name: (a, b) => collator.compare(a.name, b.name),
  pages: (a, b) => b.page_count - a.page_count,
}

/** The files whose name contains the query, in the chosen order. */
export const storageRows = (files: PdfFile[], sort: StorageSort, query: string | undefined): PdfFile[] => {
  const wanted = normalizeSearch(query ?? '')
  const shown = wanted === '' ? files : files.filter((file) => normalizeSearch(file.name).includes(wanted))
  return shown.toSorted(COMPARE[sort])
}

/** The bytes of every file together. */
export const totalBytes = (files: PdfFile[]) => files.reduce((sum, file) => sum + file.size_bytes, 0)
