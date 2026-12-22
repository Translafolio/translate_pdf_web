const isPageList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((page) => Number.isInteger(page) && page > 0)

const pageListStorage = (name: string) => ({
  get(runId: string): number[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(`${name}.${runId}`) ?? '[]')
      return isPageList(value) ? value : []
    } catch {
      return []
    }
  },

  set(runId: string, pages: number[]): void {
    try {
      if (pages.length === 0) localStorage.removeItem(`${name}.${runId}`)
      else localStorage.setItem(`${name}.${runId}`, JSON.stringify(pages))
    } catch {
      // Storage can be unavailable. The bar then shows until a reload.
    }
  },
})

/**
 * Pages of a run whose text was edited since its PDF was last rendered, so the
 * "Update PDF" bar survives a reload (PLAN.md §5.3). The edits themselves live
 * in the API; losing this list only hides the bar until the next edit.
 */
export const editedPages = pageListStorage('translafolio.editedPages')

/** Pages being rendered again. They are edited pages once more if that fails or is canceled. */
export const renderingPages = pageListStorage('translafolio.renderingPages')
