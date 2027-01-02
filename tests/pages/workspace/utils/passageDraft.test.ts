import { expect, it } from 'vitest'
import { makeBlock } from '@support/factories'
import {
  fitBox,
  hasPassageChange,
  isValidPassage,
  newPassage,
  passageValues,
  sameBox,
} from '@/pages/workspace/utils/passageDraft'
const size = { width: 200, height: 300 }
const block = makeBlock(2, 1)
const values = passageValues(block)
it('keeps new and resized boxes on the sheet', () => {
  const draft = newPassage(size)
  expect(draft.values.bbox).toEqual({ x: 50, y: 100, width: 100, height: 48 })
  expect(hasPassageChange(draft)).toBe(true)
  expect(isValidPassage(draft)).toBe(false)
  expect(fitBox({ x: -1, y: 400, width: 201, height: 0 }, size)).toEqual({ x: 0, y: 299, width: 200, height: 1 })
  for (const key of ['x', 'y', 'width', 'height']) expect(sameBox(block.bbox, { ...block.bbox, [key]: 9 })).toBe(false)
})
it('distinguishes a style-only change from leaving the printed style intact', () => {
  expect(hasPassageChange({ block, values })).toBe(false)
  for (const patch of [
    { translated_text: 'Another' },
    { bbox: { ...block.bbox, x: 10 } },
    { background_enabled: false },
    { background_color: '#123456' },
    { background_opacity: 0 },
    { text_opacity: 0.7 },
    { font_size: 16 },
    { show_original: true },
  ]) {
    const next = passageValues({ ...block, ...patch })
    expect(next).toMatchObject(patch)
    expect(hasPassageChange({ block, values: next })).toBe(true)
  }
  for (const action of [{ remove: true }, { reset: true }]) {
    const draft = { block, values: { ...values, translated_text: '' }, ...action }
    expect(isValidPassage(draft)).toBe(true)
    expect(hasPassageChange(draft)).toBe(true)
  }
})

it('treats omitted overrides as automatic sizing and translated text visibility', () => {
  expect(hasPassageChange({ block, values: { ...values, font_size: undefined, show_original: undefined } })).toBe(false)
  expect(passageValues({ ...block, font_size: null, show_original: null })).toMatchObject({ font_size: null, show_original: false })
})

it('accepts automatic sizing and point sizes within the inclusive limits', () => {
  for (const [font_size, valid] of [
    [undefined, true],
    [null, true],
    [1, true],
    [14.5, true],
    [512, true],
    [0, false],
    [513, false],
    [NaN, false],
  ] as const) expect(isValidPassage({ block, values: { ...values, font_size } })).toBe(valid)
})
it('counts Unicode characters and rejects blank passages', () => {
  for (const [text, valid] of [
    ['  ', false],
    ['🌞'.repeat(10000), true],
    ['b'.repeat(10001), false],
  ] as const)
    expect(isValidPassage({ block, values: { ...values, translated_text: text } })).toBe(valid)
})
