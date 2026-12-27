import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { saveBlob } from '../../../../shared/utils/api/downloadPdf'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { requestDetails, type ErrorDetails } from '../../../../shared/utils/errorDetails'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import { textFileName, toPlainText } from '../utils/plainText'
import { readAllPages } from '../utils/readExtraction'

const COPIED_MS = 2_000
const TEXT_TYPE = 'text/plain'

export type TextFailure = { title: string; message: string; details?: ErrorDetails }

const copyFailure = (message: string): TextFailure => ({ title: EXTRACTION_COPY.copyFailed, message })

/**
 * The browser only allows copying right after a click, so it gets the text as a
 * promise: reading a long document can take longer than that.
 */
const writeToClipboard = async (text: Promise<string>): Promise<TextFailure | null> => {
  const blob = text.then((content) => new Blob([content], { type: TEXT_TYPE }))
  try {
    await navigator.clipboard.write([new ClipboardItem({ [TEXT_TYPE]: blob })])
    return null
  } catch {
    // Either the text didn't load, or the browser refused.
    return text.then(
      () => copyFailure(EXTRACTION_COPY.copyBlocked),
      (error: unknown) => ({ ...copyFailure(errorMessage(error)), details: requestDetails(error) }),
    )
  }
}

/** Copies and downloads the text of an extraction, also of pages that aren't on the screen yet. */
export const useExtractionText = (extractionId: string) => {
  const queryClient = useQueryClient()
  /** What was copied last: everything, or one page by its number. */
  const [copied, setCopied] = useState<'all' | number | null>(null)
  const [busy, setBusy] = useState<'copy' | 'download' | null>(null)
  const [failure, setFailure] = useState<TextFailure | null>(null)

  const readAll = async () =>
    toPlainText(
      await queryClient.fetchQuery({
        queryKey: queryKeys.extractedText(extractionId),
        queryFn: ({ signal }) => readAllPages(extractionId, signal),
        staleTime: Number.POSITIVE_INFINITY,
      }),
    )

  const copy = async (what: 'all' | number, text: Promise<string>) => {
    setFailure(null)
    const failed = await writeToClipboard(text)
    setFailure(failed)
    if (failed) return
    setCopied(what)
    window.setTimeout(() => setCopied((current) => (current === what ? null : current)), COPIED_MS)
  }

  const copyAll = async () => {
    setBusy('copy')
    await copy('all', readAll())
    setBusy(null)
  }

  const download = async (documentName: string) => {
    setFailure(null)
    setBusy('download')
    try {
      saveBlob(new Blob([await readAll()], { type: `${TEXT_TYPE};charset=utf-8` }), textFileName(documentName))
    } catch (error) {
      setFailure({ title: EXTRACTION_COPY.downloadFailed, message: errorMessage(error), details: requestDetails(error) })
    }
    setBusy(null)
  }

  return {
    copyAll,
    copyPage: (page: number, text: string) => copy(page, Promise.resolve(text)),
    download,
    copied,
    busy,
    failure,
  }
}
