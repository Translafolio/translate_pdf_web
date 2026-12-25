import { describe, expect, it } from 'vitest'
import { greetingFor } from '@/pages/dashboard/utils/greeting'

describe('greetingFor', () => {
  it('greets by the hour', () => {
    expect(greetingFor(new Date(2026, 0, 1, 6))).toBe('Good morning')
    expect(greetingFor(new Date(2026, 0, 1, 12))).toBe('Good afternoon')
    expect(greetingFor(new Date(2026, 0, 1, 17))).toBe('Good afternoon')
    expect(greetingFor(new Date(2026, 0, 1, 18))).toBe('Good evening')
  })
})
