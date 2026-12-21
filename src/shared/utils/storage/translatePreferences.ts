import type { RunOptions } from '../../models/api'

/**
 * The last language pair and document type used, so the translate dialog
 * starts where the user left off (PLAN.md §5.2). Losing them is harmless.
 */
const STORAGE_KEY = 'translafolio.translate.preferences'

export type TranslatePreferences = {
  sourceLanguage?: string
  targetLanguage?: string
  documentType?: NonNullable<RunOptions['document_type']>
}

const DOCUMENT_TYPES = new Set(['manga', 'document'])

const optionalString = (value: unknown) => (typeof value === 'string' && value !== '' ? value : undefined)

export const translatePreferences = {
  get(): TranslatePreferences {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
      if (typeof parsed !== 'object' || parsed === null) return {}
      const { sourceLanguage, targetLanguage, documentType } = parsed as Record<string, unknown>
      return {
        sourceLanguage: optionalString(sourceLanguage),
        targetLanguage: optionalString(targetLanguage),
        documentType: DOCUMENT_TYPES.has(documentType as string)
          ? (documentType as TranslatePreferences['documentType'])
          : undefined,
      }
    } catch {
      return {}
    }
  },

  set(preferences: TranslatePreferences): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      // Storage can be unavailable (private mode, quota). The defaults are fine.
    }
  },
}
