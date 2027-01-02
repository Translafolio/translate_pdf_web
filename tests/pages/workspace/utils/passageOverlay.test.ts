import { expect, it, vi } from 'vitest'
import { boxStyle, sheetTransform, pageDelta, paperColor } from '@/pages/workspace/utils/passageOverlay'
const box = { x: 11, y: 10, width: 20, height: 20 }
const canvas = document.createElement('canvas')
canvas.width = 101
canvas.height = 101
const page = { width: 100, height: 100, scale: 2, rotation: 0, canvas }
it.each([
  [0, undefined, 5, 10, 10, 20],
  [90, 'translateX(200px) rotate(90deg)', 10, -5, 80, 10],
  [180, 'translate(200px, 200px) rotate(180deg)', -5, -10, 90, 80],
  [270, 'translateY(200px) rotate(270deg)', -10, 5, 20, 90],
] as const)('maps artwork and pointer movement at %d degrees', (rotation, transform, x, y, px, py) => {
  const surface = { ...page, rotation }
  expect(sheetTransform(surface)).toBe(transform)
  expect(pageDelta(10, 20, surface)).toEqual({ x, y })
  const read = vi.fn(() => ({ data: new Uint8ClampedArray([10, 20, 30, 255]) }))
  canvas.getContext = vi.fn(() => ({ getImageData: read })) as unknown as HTMLCanvasElement['getContext']
  expect(paperColor(box, surface)).toBe('rgb(10 20 30)')
  expect(read).toHaveBeenNthCalledWith(1, px, py, 1, 1)
})
it('uses white for missing contexts and boxes with no sampleable edges', () => {
  expect(boxStyle(box, 2)).toEqual({ left: 22, top: 20, width: 40, height: 40 })
  canvas.getContext = vi.fn(() => ({})) as unknown as HTMLCanvasElement['getContext']
  expect(paperColor({ x: 0, y: 0, width: 100, height: 100 }, page)).toBe('#ffffff')
  canvas.getContext = vi.fn(() => null)
  expect(paperColor(box, page)).toBe('#ffffff')
})
