import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import type { PdfFile, TextExtractionOptions } from '../../../../shared/models/api'
import { queryKeys } from '../../../../shared/utils/api/queryKeys'
import { isAbortError } from '../../../../shared/utils/api/sendWithProgress'
import { uploadPdf } from '../../../../shared/utils/api/uploadPdf'
import { isPicture, pictureToPdf } from '../utils/pictures'
import { useCreateExtraction } from './useCreateExtraction'

/** What is under way between submitting the form and opening the extraction. */
export type StartStage = { name: 'converting' } | { name: 'uploading'; share: number } | { name: 'starting' }

/** A document of the account by its id, or a new file. */
export type ExtractionSource = string | File

export type StartFailure = {
  error: unknown
  /** The new file, when it was stored before something else failed. */
  stored: PdfFile | null
}

const STARTING: StartStage = { name: 'starting' }

const storeFile = async (file: File, signal: AbortSignal, onStage: (stage: StartStage) => void) => {
  let pdf = file
  if (isPicture(file)) {
    onStage({ name: 'converting' })
    pdf = await pictureToPdf(file, signal)
  }
  onStage({ name: 'uploading', share: 0 })
  return uploadPdf(pdf, {
    signal,
    onProgress: ({ loaded, total }) => onStage({ name: 'uploading', share: total > 0 ? loaded / total : 0 }),
  })
}

/** Stores a new file when needed, a picture as a PDF, then starts reading it. */
export const useStartExtraction = () => {
  const queryClient = useQueryClient()
  const { mutateAsync: create } = useCreateExtraction()
  const [stage, setStage] = useState<StartStage | null>(null)
  const [failure, setFailure] = useState<StartFailure | null>(null)
  const current = useRef<AbortController | null>(null)

  // Leaving the page stops an upload: nothing would show how it went.
  useEffect(() => () => current.current?.abort(), [])

  const run = async (source: ExtractionSource, options: TextExtractionOptions, signal: AbortSignal) => {
    let stored: PdfFile | null = null
    try {
      if (typeof source !== 'string') {
        stored = await storeFile(source, signal, setStage)
        void queryClient.invalidateQueries({ queryKey: queryKeys.files })
      }
      setStage(STARTING)
      await create({ fileId: stored?.id ?? String(source), options, signal })
      return null
    } catch (error) {
      return isAbortError(error) ? null : { error, stored }
    }
  }

  /** Gives why it failed, or null when the extraction opens or the user canceled. */
  const start = async (source: ExtractionSource, options: TextExtractionOptions): Promise<StartFailure | null> => {
    const controller = new AbortController()
    current.current = controller
    setFailure(null)
    setStage(STARTING)
    const failed = await run(source, options, controller.signal)
    setStage(null)
    setFailure(failed)
    return failed
  }

  return { start, cancel: () => current.current?.abort(), stage, failure }
}
