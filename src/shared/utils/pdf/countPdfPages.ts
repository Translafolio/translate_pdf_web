import { pdfJs } from './pdfjs'

/** The number of pages of a PDF on this device, or null when it can't be opened here. */
export const countPdfPages = async (file: File): Promise<number | null> => {
  try {
    const [pdfjs, data] = await Promise.all([pdfJs(), file.arrayBuffer()])
    const task = pdfjs.getDocument({ data })
    try {
      return (await task.promise).numPages
    } finally {
      await task.destroy()
    }
  } catch {
    return null
  }
}
