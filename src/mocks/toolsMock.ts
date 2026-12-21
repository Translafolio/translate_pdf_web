/**
 * Explicit mock adapters for the tools the API doesn't offer yet (PLAN.md
 * §5.7). They only wait and return sample results; nothing leaves the browser.
 */

const wait = (milliseconds: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, milliseconds)
    signal?.addEventListener('abort', () => {
      window.clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

const SAMPLE_TEXT = `Sample extracted text

This is what the OCR tool will return once the server offers it: the text of
each page, in reading order, ready to copy or download.

Page 1
Delivery notice — Order 2026-118
Ana ordered 12 blue notebooks. The total price is 36 euros.`

/** Pretends to read the text of a file. */
export const extractTextMock = async (file: File, signal?: AbortSignal) => {
  await wait(1400, signal)
  return `${SAMPLE_TEXT}\n\n(Source: ${file.name})`
}

/** Pretends to run a PDF tool. */
export const runPdfToolMock = async (signal?: AbortSignal) => {
  await wait(1600, signal)
}

/** Pretends to build a PDF from images. */
export const createPdfFromImagesMock = async (signal?: AbortSignal) => {
  await wait(1200, signal)
}
