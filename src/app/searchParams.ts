/** URL search parameters of each route, validated so bad links can't break a page. */

const DOCUMENT_STATUSES = ['translated', 'running', 'failed'] as const
const RUN_STATUSES = ['running', 'failed'] as const

export type DocumentStatusFilter = (typeof DOCUMENT_STATUSES)[number]
export type RunStatusFilter = (typeof RUN_STATUSES)[number]
export type LibraryView = 'list' | 'mosaic'

const LIBRARY_VIEWS = ['list', 'mosaic'] as const

const oneOf = <T extends string>(options: readonly T[], value: unknown): T | undefined =>
  options.find((option) => option === value)

const nonEmptyString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined

export type SignInSearch = { redirect?: string }
export const validateSignInSearch = (search: Record<string, unknown>): SignInSearch => ({
  redirect: nonEmptyString(search.redirect),
})

/** `folder` is a folder id, or "unsorted" for documents in no folder. */
export type DocumentsSearch = { q?: string; status?: DocumentStatusFilter; folder?: string; view?: LibraryView }
export const validateDocumentsSearch = (search: Record<string, unknown>): DocumentsSearch => ({
  q: nonEmptyString(search.q),
  status: oneOf(DOCUMENT_STATUSES, search.status),
  folder: nonEmptyString(search.folder),
  view: oneOf(LIBRARY_VIEWS, search.view),
})

/** `file` is a document of the account to translate; without it the page asks for one. */
export type TranslateSearch = { file?: string }
export const validateTranslateSearch = (search: Record<string, unknown>): TranslateSearch => ({
  file: nonEmptyString(search.file),
})

/** `file` is a document of the account to read; without it the page asks for one. */
export type OcrSearch = { file?: string }
export const validateOcrSearch = (search: Record<string, unknown>): OcrSearch => ({
  file: nonEmptyString(search.file),
})

const DASHBOARD_PERIODS = ['week', 'month'] as const
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number]

export type DashboardSearch = { period?: DashboardPeriod }
export const validateDashboardSearch = (search: Record<string, unknown>): DashboardSearch => ({
  period: oneOf(DASHBOARD_PERIODS, search.period),
})

export type ActivitySearch = { status?: RunStatusFilter }
export const validateActivitySearch = (search: Record<string, unknown>): ActivitySearch => ({
  status: oneOf(RUN_STATUSES, search.status),
})

const WORKSPACE_VIEWS = ['original', 'translated', 'split'] as const
export type WorkspaceView = (typeof WORKSPACE_VIEWS)[number]
export const ZOOM_LEVELS = [50, 75, 100, 125, 150, 200, 300] as const

const positiveInteger = (value: unknown, max: number): number | undefined => {
  const number = typeof value === 'string' ? Number(value) : value
  return typeof number === 'number' && Number.isInteger(number) && number >= 1 && number <= max ? number : undefined
}

/**
 * The workspace's view, page and zoom live in the URL (PLAN.md §4.1). `all`
 * also shows the pages that the shown run didn't translate.
 */
export type WorkspaceSearch = { view?: WorkspaceView; page?: number; zoom?: number; run?: string; all?: true }
export const validateWorkspaceSearch = (search: Record<string, unknown>): WorkspaceSearch => {
  const zoom = positiveInteger(search.zoom, 1000)
  return {
    view: oneOf(WORKSPACE_VIEWS, search.view),
    page: positiveInteger(search.page, 1500),
    zoom: zoom !== undefined && (ZOOM_LEVELS as readonly number[]).includes(zoom) ? zoom : undefined,
    run: nonEmptyString(search.run),
    all: search.all === true ? true : undefined,
  }
}

export const STORAGE_SORTS = ['largest', 'smallest', 'newest', 'oldest', 'name', 'pages'] as const
export type StorageSort = (typeof STORAGE_SORTS)[number]

/** How the storage page orders, filters and displays the documents. */
export type StorageSearch = { sort?: StorageSort; q?: string; view?: LibraryView }
export const validateStorageSearch = (search: Record<string, unknown>): StorageSearch => ({
  sort: oneOf(STORAGE_SORTS, search.sort),
  q: nonEmptyString(search.q),
  view: oneOf(LIBRARY_VIEWS, search.view),
})
