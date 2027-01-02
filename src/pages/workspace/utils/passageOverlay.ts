import type { PdfPageOverlay } from '../../../shared/components/pdf/PdfPage'
import type { BoundingBox } from '../../../shared/models/api'

export const sheetTransform = ({ width, height, rotation, scale }: PdfPageOverlay) => {
  switch (rotation) {
    case 90: return `translateX(${height * scale}px) rotate(90deg)`
    case 180: return `translate(${width * scale}px, ${height * scale}px) rotate(180deg)`
    case 270: return `translateY(${width * scale}px) rotate(270deg)`
    default: return undefined
  }
}

export const pageDelta = (dx: number, dy: number, { rotation, scale }: PdfPageOverlay) => {
  const x = dx / scale
  const y = dy / scale
  switch (rotation) {
    case 90: return { x: y, y: -x }
    case 180: return { x: -x, y: -y }
    case 270: return { x: -y, y: x }
    default: return { x, y }
  }
}

export const boxStyle = ({ x, y, width, height }: BoundingBox, scale: number) => ({
  left: x * scale,
  top: y * scale,
  width: width * scale,
  height: height * scale,
})

const canvasPoint = (x: number, y: number, { canvas, width, height, rotation }: PdfPageOverlay) => {
  const u = x / width
  const v = y / height
  const px = (value: number) => Math.round(value * (canvas.width - 1))
  const py = (value: number) => Math.round(value * (canvas.height - 1))
  switch (rotation) {
    case 90: return [px(1 - v), py(u)] as const
    case 180: return [px(1 - u), py(1 - v)] as const
    case 270: return [px(v), py(1 - u)] as const
    default: return [px(u), py(v)] as const
  }
}

/** Sample nearby page paper to hide the published glyphs during editing. */
export const paperColor = (box: BoundingBox, page: PdfPageOverlay) => {
  const context = page.canvas.getContext('2d')
  if (!context) return '#ffffff'
  const points = [
    [box.x - 1, box.y + box.height / 2],
    [box.x + box.width + 1, box.y + box.height / 2],
    [box.x + box.width / 2, box.y - 1],
    [box.x + box.width / 2, box.y + box.height + 1],
  ]
  const colors = points
    .filter(([x, y]) => x >= 0 && x < page.width && y >= 0 && y < page.height)
    .map(([x, y]) => context.getImageData(...canvasPoint(x, y, page), 1, 1).data)
  const total = (color: Uint8ClampedArray) => color[0] + color[1] + color[2]
  const color = colors.toSorted((a, b) => total(a) - total(b))[Math.floor(colors.length / 2)]
  return color ? `rgb(${color[0]} ${color[1]} ${color[2]})` : '#ffffff'
}
