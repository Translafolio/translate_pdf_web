import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { translatePreferences } from '@/shared/utils/storage/translatePreferences'

beforeEach(() => localStorage.clear())

afterEach(() => vi.useRealTimers())

/** Makes every use of localStorage throw, as private mode or a full quota do. */
const breakStorage = () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
}

describe('translatePreferences', () => {
  it('starts empty', () => {
    expect(translatePreferences.get()).toEqual({})
  })

  it('keeps the last languages and document type', () => {
    translatePreferences.set({ sourceLanguage: 'ja', targetLanguage: 'en', documentType: 'manga' })
    expect(translatePreferences.get()).toEqual({ sourceLanguage: 'ja', targetLanguage: 'en', documentType: 'manga' })
  })

  it('drops values of the wrong kind', () => {
    localStorage.setItem(
      'translafolio.translate.preferences',
      JSON.stringify({ sourceLanguage: '', targetLanguage: 5, documentType: 'comic' }),
    )
    expect(translatePreferences.get()).toEqual({
      sourceLanguage: undefined,
      targetLanguage: undefined,
      documentType: undefined,
    })
  })

  it.each(['null', '5', 'not json'])('ignores the stored value %s', (value) => {
    localStorage.setItem('translafolio.translate.preferences', value)
    expect(translatePreferences.get()).toEqual({})
  })

  it('works without storage', () => {
    breakStorage()
    expect(translatePreferences.get()).toEqual({})
    expect(() => translatePreferences.set({})).not.toThrow()
  })
})
