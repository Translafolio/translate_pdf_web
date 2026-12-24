import { describe, expect, it } from 'vitest'
import {
  formatBytes,
  formatCount,
  formatDate,
  formatDateTime,
  formatDuration,
  formatRelativeTime,
  formatTokens,
  plural,
} from '@/shared/utils/format'

describe('formatBytes', () => {
  it.each([
    [0, '0 B'],
    [512, '512 B'],
    [1536, '1.5 KB'],
    [1024 * 1024, '1.0 MB'],
    [150 * 1024, '150 KB'],
    [5 * 1024 ** 3, '5.0 GB'],
    [2 * 1024 ** 4, '2.0 TB'],
    [2048 * 1024 ** 4, '2048 TB'],
  ])('writes %d bytes as %s', (bytes, text) => {
    expect(formatBytes(bytes)).toBe(text)
  })
})

describe('formatRelativeTime', () => {
  const now = Date.parse('2026-06-15T12:00:00Z')
  const ago = (seconds: number) => new Date(now - seconds * 1000).toISOString()

  it('says "just now" within a short window, past or future', () => {
    expect(formatRelativeTime(ago(10), now)).toBe('just now')
    expect(formatRelativeTime(ago(-10), now)).toBe('just now')
  })

  it.each([
    [60 * 5, '5 minutes ago'],
    [3600 * 3, '3 hours ago'],
    [86400, 'yesterday'],
    [86400 * 3, '3 days ago'],
    [86400 * 14, '2 weeks ago'],
    [86400 * 70, '2 months ago'],
    [86400 * 800, '2 years ago'],
  ])('writes %d seconds ago as "%s"', (seconds, text) => {
    expect(formatRelativeTime(ago(seconds), now)).toBe(text)
  })

  it('writes a time in the future', () => {
    expect(formatRelativeTime(ago(-3600 * 2), now)).toBe('in 2 hours')
  })
})

describe('dates', () => {
  it('formats a date and a date with time', () => {
    expect(formatDate('2026-06-15T12:00:00Z')).toMatch(/Jun 1[5-6], 2026/)
    expect(formatDateTime('2026-06-15T12:00:00Z')).toMatch(/Jun 1[5-6], 2026/)
  })
})

describe('counts', () => {
  it('groups thousands', () => {
    expect(formatCount(1234567)).toBe('1,234,567')
  })

  it('picks the singular only for one', () => {
    expect(plural(1, 'page', 'pages')).toBe('1 page')
    expect(plural(0, 'page', 'pages')).toBe('0 pages')
    expect(plural(1200, 'page', 'pages')).toBe('1,200 pages')
  })

  it('writes tokens in a compact form', () => {
    expect(formatTokens(128_000)).toBe('128K')
    expect(formatTokens(1_000_000)).toBe('1M')
    expect(formatTokens(950)).toBe('950')
  })
})

describe('formatDuration', () => {
  it.each([
    [-5000, '0 s'],
    [45_000, '45 s'],
    [180_000, '3 min'],
    [3_900_000, '1 h 5 min'],
    [7_200_000, '2 h'],
  ])('writes %d ms as %s', (milliseconds, text) => {
    expect(formatDuration(milliseconds)).toBe(text)
  })
})
