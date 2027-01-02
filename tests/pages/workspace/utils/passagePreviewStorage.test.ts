import { expect, it, vi } from 'vitest'
import { passagePreviewStorage as storage } from '@/pages/workspace/utils/passagePreviewStorage'
const box = { x: 0, y: 0, width: 45, height: 23 }
it('restores coordinates per run and clears them after a render', () => {
  storage.set('a', { 1: { first: box, added: null } })
  expect(storage.get('a')).toEqual({ 1: { first: box, added: null } })
  expect(storage.get('b')).toEqual({})
  storage.set('a', {})
  expect(storage.get('a')).toEqual({})
})
it('discards malformed storage entries', () => {
  const key = 'translafolio.passagePreviews.test'
  for (const entry of ['bad', '[]', 'null']) {
    localStorage.setItem(key, entry)
    expect(storage.get('test')).toEqual({})
  }
  localStorage.setItem(key, JSON.stringify({ bogus: {}, 3: 2, 2: { bad: {}, wrong: 1, right: box } }))
  expect(storage.get('test')).toEqual({ 2: { right: box } })
  localStorage.removeItem(key)
})
it('still allows editing if the browser blocks storage', () => {
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('blocked')
  })
  expect(() => storage.set('a', { 1: { first: box } })).not.toThrow()
  spy.mockRestore()
})
