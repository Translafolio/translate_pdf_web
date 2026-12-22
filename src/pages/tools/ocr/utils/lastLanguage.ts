import { translatePreferences } from '../../../../shared/utils/storage/translatePreferences'

const STORAGE_KEY = 'translafolio.ocr.language'

/** The language read last, or the one translated from last. Losing it is harmless. */
export const lastLanguage = {
  get(): string {
    try {
      return localStorage.getItem(STORAGE_KEY) ?? translatePreferences.get().sourceLanguage ?? ''
    } catch {
      return ''
    }
  },

  set(language: string): void {
    try {
      localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Storage can be unavailable (private mode, quota). The user chooses again.
    }
  },
}
