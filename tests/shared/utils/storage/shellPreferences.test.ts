import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { shellPreferences } from '@/shared/utils/storage/shellPreferences'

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

describe('shellPreferences', () => {
  it('has the context panel open until it is closed', () => {
    expect(shellPreferences.isContextPanelOpen()).toBe(true)
    shellPreferences.setContextPanelOpen(false)
    expect(shellPreferences.isContextPanelOpen()).toBe(false)
    shellPreferences.setContextPanelOpen(true)
    expect(shellPreferences.isContextPanelOpen()).toBe(true)
  })

  it('works without storage', () => {
    breakStorage()
    expect(shellPreferences.isContextPanelOpen()).toBe(true)
    expect(() => shellPreferences.setContextPanelOpen(false)).not.toThrow()
  })
})
