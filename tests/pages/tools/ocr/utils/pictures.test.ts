import { afterEach, describe, expect, it, vi } from 'vitest'
import * as creating from '@/shared/utils/tools/createPdfFromImages'
import { isPicture, pictureToPdf, READABLE_FILES } from '@/pages/tools/ocr/utils/pictures'

const file = (name: string, type: string) => new File(['x'], name, { type })
const bitmap = (width: number, height: number) => vi.fn().mockResolvedValue({ width, height, close: vi.fn() })

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('READABLE_FILES', () => {
  it('offers PDFs and the pictures', () => {
    expect(READABLE_FILES).toBe('application/pdf,.pdf,image/png,image/jpeg,image/webp')
  })
})

describe('isPicture', () => {
  it.each(['image/png', 'image/jpeg', 'image/webp'])('knows %s by its type', (type) => {
    expect(isPicture(file('a', type))).toBe(true)
  })

  it.each(['a.png', 'a.JPG', 'a.jpeg', 'a.webp'])('knows %s by its name when the browser gave no type', (name) => {
    expect(isPicture(file(name, ''))).toBe(true)
  })

  it('does not take a PDF, or a type it does not know', () => {
    expect(isPicture(file('a.pdf', 'application/pdf'))).toBe(false)
    expect(isPicture(file('a.gif', ''))).toBe(false)
  })

  it('trusts the type over the name', () => {
    expect(isPicture(file('a.png', 'text/plain'))).toBe(false)
  })
})

describe('pictureToPdf', () => {
  it('makes a PDF of one page, in the name of the picture, on a landscape page for a wide one', async () => {
    const make = vi.spyOn(creating, 'createPdfFromImages').mockResolvedValue(new Blob(['pdf']))
    const signal = new AbortController().signal
    const picture = file('photo.jpeg', 'image/jpeg')
    vi.stubGlobal('createImageBitmap', bitmap(200, 100))
    const pdf = await pictureToPdf(picture, signal)
    expect(pdf).toMatchObject({ name: 'photo.pdf', type: 'application/pdf' })
    expect(make).toHaveBeenCalledWith([{ file: picture, quarterTurns: 0 }], { page_size: 'a4', orientation: 'landscape', margin: 'none' }, signal)
  })

  it('uses a portrait page for a tall one, and a name without an extension', async () => {
    const make = vi.spyOn(creating, 'createPdfFromImages').mockResolvedValue(new Blob(['pdf']))
    vi.stubGlobal('createImageBitmap', bitmap(100, 200))
    expect((await pictureToPdf(file('scan', 'image/png'), new AbortController().signal)).name).toBe('scan.pdf')
    expect(make).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ orientation: 'portrait' }), expect.anything())
  })

  it('frees the bitmap it opened', async () => {
    vi.spyOn(creating, 'createPdfFromImages').mockResolvedValue(new Blob(['pdf']))
    const close = vi.fn()
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width: 1, height: 1, close }))
    await pictureToPdf(file('a.png', 'image/png'), new AbortController().signal)
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('leaves a picture the browser cannot open to the API, on a portrait page', async () => {
    const make = vi.spyOn(creating, 'createPdfFromImages').mockResolvedValue(new Blob(['pdf']))
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('broken')))
    await pictureToPdf(file('bad.png', 'image/png'), new AbortController().signal)
    expect(make).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ orientation: 'portrait' }), expect.anything())
  })
})
