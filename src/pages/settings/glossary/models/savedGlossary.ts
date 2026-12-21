import type { GlossaryTerm } from '../../../../shared/models/api'

export type SavedSeries = { title: string; savedAt: string }

export type SavedTerm = {
  series: string
  term: string
  kind: GlossaryTerm['kind']
  /** Target language codes it was saved with. */
  languages: string[]
  savedAt: string
}

/** What this browser saved, newest first. */
export type SavedGlossary = { series: SavedSeries[]; terms: SavedTerm[] }
