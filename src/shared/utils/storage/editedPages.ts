/**
 * Pages of a run whose text was edited since its PDF was last rendered, so the
 * "Update PDF" bar survives a reload (PLAN.md §5.3). The edits themselves live
 * in the API; losing this list only hides the bar until the next edit.
 */
const keyFor = (runId: string) => `translafolio.editedPages.${runId}`

const isPageList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((page) => Number.isInteger(page) && page > 0)

export const editedPages = {
  get(runId: string): number[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(keyFor(runId)) ?? '[]')
      return isPageList(value) ? value : []
    } catch {
      return []
    }
  },

  set(runId: string, pages: number[]): void {
    try {
      if (pages.length === 0) localStorage.removeItem(keyFor(runId))
      else localStorage.setItem(keyFor(runId), JSON.stringify(pages))
    } catch {
      // Storage can be unavailable. The bar then shows until a reload.
    }
  },
}
