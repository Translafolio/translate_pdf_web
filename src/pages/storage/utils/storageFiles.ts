import type { StorageSort } from '../../../app/searchParams'
import type { PdfFile } from '../../../shared/models/api'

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

/** The files returned by the API, in the chosen order. Name search happens on the server. */
export const storageRows = (files: PdfFile[], sort: StorageSort): PdfFile[] => files.toSorted(COMPARE[sort])

/** The bytes of every file together. */
export const totalBytes = (files: PdfFile[]) => files.reduce((sum, file) => sum + file.size_bytes, 0)
