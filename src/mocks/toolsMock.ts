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

/** Pretends to run a PDF tool. */
export const runPdfToolMock = async (signal?: AbortSignal) => {
  await wait(1600, signal)
}

/** Pretends to build a PDF from images. */
export const createPdfFromImagesMock = async (signal?: AbortSignal) => {
  await wait(1200, signal)
}
