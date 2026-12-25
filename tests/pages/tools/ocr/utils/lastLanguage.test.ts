import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { lastLanguage } from '@/pages/tools/ocr/utils/lastLanguage'
import { translatePreferences } from '@/shared/utils/storage/translatePreferences'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('lastLanguage', () => {
  it('is nothing when nothing is known', () => {
    expect(lastLanguage.get()).toBe('')
  })

  it('is the language translated from, when none was read yet', () => {
    translatePreferences.set({ sourceLanguage: 'ja-JP', targetLanguage: 'en' })
    expect(lastLanguage.get()).toBe('ja-JP')
  })

  it('is the language read last, over the one translated from', () => {
    translatePreferences.set({ sourceLanguage: 'ja-JP', targetLanguage: 'en' })
    lastLanguage.set('fr')
    expect(lastLanguage.get()).toBe('fr')
  })

  it('does not mind that storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(lastLanguage.get()).toBe('')
  })

  it('does not mind that storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    expect(() => lastLanguage.set('fr')).not.toThrow()
  })
})
