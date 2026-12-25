import { describe, expect, it } from 'vitest'
import { sheetWidth } from '@/pages/workspace/utils/sheetWidth'

describe('sheetWidth', () => {
  it('fits the sheet to the canvas at 100%', () => {
    expect(sheetWidth(600, 1, 100)).toBe(600)
  })

  it('never goes wider than is readable at 100%', () => {
    expect(sheetWidth(2000, 1, 100)).toBe(820)
  })

  it('scales with the zoom', () => {
    expect(sheetWidth(600, 1, 50)).toBe(300)
    expect(sheetWidth(600, 1, 200)).toBe(1200)
    expect(sheetWidth(2000, 1, 200)).toBe(1640)
  })

  it('shares the room between columns, with a gap', () => {
    expect(sheetWidth(616, 2, 100)).toBe(300)
  })

  it('falls back to a width before the canvas is measured', () => {
    expect(sheetWidth(0, 1, 100)).toBe(640)
    expect(sheetWidth(0, 2, 50)).toBe(320)
  })

  it('is never narrower than 120', () => {
    expect(sheetWidth(200, 1, 50)).toBe(120)
  })

  it('rounds to a whole number', () => {
    expect(Number.isInteger(sheetWidth(333, 1, 75))).toBe(true)
    expect(sheetWidth(333, 1, 75)).toBe(250)
  })
})
