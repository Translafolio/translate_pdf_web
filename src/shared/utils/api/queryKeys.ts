/**
 * TanStack Query keys. Nested under a few roots so one invalidation reaches
 * every view of the same data: invalidating `files` refreshes the documents
 * list, the dashboard and the storage gauge together.
 */
import type { FileRunState } from '../../models/api'

/** The filters of a file list, normalized so equal filters share a cache entry. */
export type FileQuery = { q?: string; status?: FileRunState[]; folder_id?: string; unsorted?: true }

export const queryKeys = {
  currentUser: ['users', 'me'] as const,
  files: ['files'] as const,
  /** Every filtered, paged list of files. */
  fileLists: ['files', 'pages'] as const,
  filePages: (query: FileQuery, pageSize: number) => ['files', 'pages', query, pageSize] as const,
  /** Every file, for pickers and the storage page. */
  allFiles: ['files', 'all'] as const,
  storageUsage: ['files', 'usage'] as const,
  fileDetails: ['files', 'detail'] as const,
  file: (fileId: string) => ['files', 'detail', fileId] as const,
  folders: ['folders'] as const,
  runs: ['runs'] as const,
  recentRuns: ['runs', 'recent'] as const,
  fileRuns: (fileId: string) => ['runs', 'file', fileId] as const,
  run: (runId: string) => ['runs', 'detail', runId] as const,
  runEvents: (runId: string) => ['runs', 'events', runId] as const,
  pageBlocks: (runId: string, page: number) => ['runs', 'blocks', runId, page] as const,
  /** Every period of the account's token usage. */
  tokenUsage: ['token-usage'] as const,
  recentTokenUsage: (days: number) => ['token-usage', days] as const,
  languages: ['languages'] as const,
  llmSettings: ['llm-settings'] as const,
  credentials: ['llm-credentials'] as const,
  knownModels: (provider: string) => ['llm-models', provider] as const,
  thumbnail: (fileId: string) => ['thumbnail', fileId] as const,
  /** Every list of the server's shared series and terms. */
  glossary: ['glossary'] as const,
  seriesPages: (q: string | undefined) => ['glossary', 'series', 'pages', q] as const,
  seriesSuggestions: (q: string | undefined) => ['glossary', 'series', 'suggestions', q] as const,
  glossaryTermPages: (series: string, q: string | undefined) => ['glossary', 'terms', series, q] as const,
  /** Under `files`, because deleting a document deletes its extractions. */
  recentExtractions: ['files', 'extractions', 'recent'] as const,
  extraction: (extractionId: string) => ['files', 'extractions', 'detail', extractionId] as const,
  /** Text that was read never changes, so it stays out of reach of the `files` refreshes. */
  extractedPages: (extractionId: string) => ['extracted-text', extractionId, 'pages'] as const,
  extractedText: (extractionId: string) => ['extracted-text', extractionId, 'all'] as const,
}
