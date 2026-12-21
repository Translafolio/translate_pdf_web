/**
 * pdf.js needs data files for some PDFs: Adobe CMaps for CJK text, standard
 * fonts for PDFs that don't embed theirs, and wasm image decoders. Vite turns
 * each one into an asset URL that is fetched only when a PDF asks for it.
 */
const CMAPS = import.meta.glob<string>('/node_modules/pdfjs-dist/cmaps/*.bcmap', { query: '?url', import: 'default' })
const FONTS = import.meta.glob<string>('/node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}', {
  query: '?url',
  import: 'default',
})
const WASM = import.meta.glob<string>('/node_modules/pdfjs-dist/wasm/*.wasm', { query: '?url', import: 'default' })

const FOLDERS = {
  cMapUrl: { loaders: CMAPS, folder: 'cmaps' },
  standardFontDataUrl: { loaders: FONTS, folder: 'standard_fonts' },
  wasmUrl: { loaders: WASM, folder: 'wasm' },
} as const

type Kind = keyof typeof FOLDERS

/** Passed to `getDocument` as `BinaryDataFactory`, with `useWorkerFetch: false`. */
export class BundledBinaryDataFactory {
  async fetch({ kind, filename }: { kind: Kind; filename: string }): Promise<Uint8Array> {
    const { loaders, folder } = FOLDERS[kind]
    const load = loaders[`/node_modules/pdfjs-dist/${folder}/${filename}`]
    if (!load) throw new Error(`pdf.js data file not bundled: ${folder}/${filename}`)
    const response = await fetch(await load())
    if (!response.ok) throw new Error(`Couldn't load ${folder}/${filename}`)
    return new Uint8Array(await response.arrayBuffer())
  }
}
