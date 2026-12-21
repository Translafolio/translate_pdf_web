import type { GlossaryTerm, Series } from '../../../../shared/models/api'
import { TERM_KINDS } from '../constants/glossaryCopy'
import type { SavedGlossary, SavedSeries, SavedTerm } from '../models/savedGlossary'

/**
 * A per-account record of what was saved from this browser, so people can see
 * and reuse exact series titles. The API stores the glossary but cannot list it.
 */
const keyFor = (userId: string) => `translafolio.glossary.${userId}`
const MAX_ENTRIES = 50
const KINDS = new Set<string>(TERM_KINDS.map((kind) => kind.value))

export const EMPTY_SAVED_GLOSSARY: SavedGlossary = { series: [], terms: [] }

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const isSavedSeries = (value: unknown): value is SavedSeries =>
  isRecord(value) && typeof value.title === 'string' && typeof value.savedAt === 'string'

const isSavedTerm = (value: unknown): value is SavedTerm =>
  isRecord(value) &&
  typeof value.series === 'string' &&
  typeof value.term === 'string' &&
  typeof value.kind === 'string' &&
  KINDS.has(value.kind) &&
  Array.isArray(value.languages) &&
  value.languages.every((code) => typeof code === 'string') &&
  typeof value.savedAt === 'string'

const parse = (raw: string | null): SavedGlossary => {
  if (!raw) return EMPTY_SAVED_GLOSSARY
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return EMPTY_SAVED_GLOSSARY
    return {
      series: Array.isArray(parsed.series) ? parsed.series.filter(isSavedSeries) : [],
      terms: Array.isArray(parsed.terms) ? parsed.terms.filter(isSavedTerm) : [],
    }
  } catch {
    return EMPTY_SAVED_GLOSSARY
  }
}

const sameText = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0

const read = (userId: string): SavedGlossary => {
  try {
    return parse(localStorage.getItem(keyFor(userId)))
  } catch {
    return EMPTY_SAVED_GLOSSARY
  }
}

const write = (userId: string, saved: SavedGlossary) => {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(saved))
  } catch {
    // Storage full or blocked: the save itself already succeeded on the server.
  }
}

const withSeries = (saved: SavedGlossary, title: string, savedAt: string): SavedSeries[] =>
  [{ title, savedAt }, ...saved.series.filter((entry) => !sameText(entry.title, title))].slice(0, MAX_ENTRIES)

export const savedGlossaryStorage = {
  get: read,

  recordSeries(userId: string, series: Series) {
    const saved = read(userId)
    write(userId, { ...saved, series: withSeries(saved, series.title, new Date().toISOString()) })
  },

  recordTerm(userId: string, term: GlossaryTerm) {
    const saved = read(userId)
    const savedAt = new Date().toISOString()
    const entry: SavedTerm = {
      series: term.series,
      term: term.source_term,
      kind: term.kind,
      languages: Object.keys(term.translations),
      savedAt,
    }
    const others = saved.terms.filter((other) => !(sameText(other.series, term.series) && other.term === term.source_term))
    // Saving a term registers an unknown series, so remember the series too.
    write(userId, { series: withSeries(saved, term.series, savedAt), terms: [entry, ...others].slice(0, MAX_ENTRIES) })
  },
}
