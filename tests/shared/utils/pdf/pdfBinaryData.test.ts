import { afterEach, describe, expect, it, vi } from 'vitest'
import { BundledBinaryDataFactory } from '@/shared/utils/pdf/pdfBinaryData'

afterEach(() => vi.unstubAllGlobals())

const factory = new BundledBinaryDataFactory()

/** The names of the data files pdf.js ships, by the kind it asks for. */
const SHIPPED = {
  cMapUrl: Object.keys(import.meta.glob('/node_modules/pdfjs-dist/cmaps/*.bcmap')),
  standardFontDataUrl: Object.keys(import.meta.glob('/node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}')),
  wasmUrl: Object.keys(import.meta.glob('/node_modules/pdfjs-dist/wasm/*.wasm')),
} as const

describe('BundledBinaryDataFactory', () => {
  it.each(Object.entries(SHIPPED) as [keyof typeof SHIPPED, string[]][])(
    'gives the bytes of every shipped %s file',
    async (kind, paths) => {
      expect(paths.length).toBeGreaterThan(0)
      const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(new Uint8Array([1, 2, 3]))))
      vi.stubGlobal('fetch', fetchMock)
      for (const path of paths) {
        expect(await factory.fetch({ kind, filename: path.split('/').pop() as string })).toEqual(new Uint8Array([1, 2, 3]))
      }
      expect(fetchMock).toHaveBeenCalledTimes(paths.length)
    },
  )

  it('refuses a file that is not bundled', async () => {
    await expect(factory.fetch({ kind: 'cMapUrl', filename: 'nope.bcmap' })).rejects.toThrow(
      'pdf.js data file not bundled: cmaps/nope.bcmap',
    )
  })

  it('fails when the file cannot be downloaded', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })))
    await expect(factory.fetch({ kind: 'wasmUrl', filename: 'openjpeg.wasm' })).rejects.toThrow(
      "Couldn't load wasm/openjpeg.wasm",
    )
  })
})
