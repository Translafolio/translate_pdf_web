import type { BoundingBox } from '../../../shared/models/api'
import type { PagePreviews } from '../models/passageEditor'

const previewKey = (runId: string) => `translafolio.passagePreviews.${runId}`

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isBox = (value: unknown): value is BoundingBox =>
  isRecord(value) && [value.x, value.y, value.width, value.height].every(Number.isFinite)

export const passagePreviewStorage = {
  get(runId: string): PagePreviews {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(previewKey(runId)) ?? '{}')
      if (!isRecord(value)) return {}
      const pages: PagePreviews = {}
      for (const [page, blocks] of Object.entries(value)) {
        if (!/^\d+$/.test(page) || !isRecord(blocks)) continue
        pages[Number(page)] = Object.fromEntries(
          Object.entries(blocks).filter((entry): entry is [string, BoundingBox | null] =>
            entry[1] === null || isBox(entry[1]),
          ),
        )
      }
      return pages
    } catch {
      return {}
    }
  },
  set(runId: string, pages: PagePreviews): void {
    try {
      if (Object.keys(pages).length > 0) localStorage.setItem(previewKey(runId), JSON.stringify(pages))
      else localStorage.removeItem(previewKey(runId))
    } catch {
      // The in-memory previews still follow the saved changes until reload.
    }
  },
}
