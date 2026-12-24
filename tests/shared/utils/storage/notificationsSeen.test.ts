import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notificationsSeen } from '@/shared/utils/storage/notificationsSeen'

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

describe('notificationsSeen', () => {
  it('remembers the time for each account', () => {
    notificationsSeen.set('u1', 1234)
    expect(notificationsSeen.get('u1')).toBe(1234)
    expect(notificationsSeen.get('u2')).toBe(0)
  })

  it('ignores a value that is not a number', () => {
    localStorage.setItem('translafolio.notifications.seenAt.u1', 'abc')
    expect(notificationsSeen.get('u1')).toBe(0)
  })

  it('works without storage', () => {
    breakStorage()
    expect(notificationsSeen.get('u1')).toBe(0)
    expect(() => notificationsSeen.set('u1', 5)).not.toThrow()
  })
})
