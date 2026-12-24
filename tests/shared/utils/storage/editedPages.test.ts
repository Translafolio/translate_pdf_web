import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { editedPages, renderingPages } from '@/shared/utils/storage/editedPages'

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

describe('edited and rendering pages', () => {
  it('keeps a list for each run and separate lists for each kind', () => {
    editedPages.set('r1', [2, 5])
    renderingPages.set('r1', [7])
    expect(editedPages.get('r1')).toEqual([2, 5])
    expect(renderingPages.get('r1')).toEqual([7])
    expect(editedPages.get('r2')).toEqual([])
  })

  it('forgets a list that becomes empty', () => {
    editedPages.set('r1', [1])
    editedPages.set('r1', [])
    expect(localStorage.getItem('translafolio.editedPages.r1')).toBeNull()
  })

  it.each(['not json', '"text"', '[0]', '[1.5]', '["1"]', '{}'])('ignores the stored value %s', (value) => {
    localStorage.setItem('translafolio.editedPages.r1', value)
    expect(editedPages.get('r1')).toEqual([])
  })

  it('works without storage', () => {
    breakStorage()
    expect(editedPages.get('r1')).toEqual([])
    expect(() => editedPages.set('r1', [1])).not.toThrow()
  })
})
