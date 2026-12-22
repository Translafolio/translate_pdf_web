import { useEffect, useRef, useState } from 'react'
import type { UploadOptions, UploadProgress } from '../../../shared/utils/api/sendWithProgress'

export type ToolRunState =
  | { status: 'idle' }
  | { status: 'running'; upload: UploadProgress | null }
  | { status: 'failed'; error: unknown }
  | { status: 'done'; file: File }

const IDLE: ToolRunState = { status: 'idle' }

/**
 * One tool request at a time, with its progress and result. The result lives
 * only here, not in a query cache, so it is freed with the page. Leaving the
 * page cancels the request.
 */
export const useToolRun = () => {
  const [state, setState] = useState<ToolRunState>(IDLE)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  /** Gives the new file, or null when it failed or was canceled. */
  const run = async (work: (upload: UploadOptions) => Promise<File>): Promise<File | null> => {
    controller.current?.abort()
    const { signal } = (controller.current = new AbortController())
    const show = (next: ToolRunState) => {
      if (!signal.aborted) setState(next)
    }
    show({ status: 'running', upload: null })
    try {
      const file = await work({ signal, onProgress: (upload) => show({ status: 'running', upload }) })
      show({ status: 'done', file })
      return signal.aborted ? null : file
    } catch (error) {
      show({ status: 'failed', error })
      return null
    }
  }

  /** Stops a running request, or puts its result away. */
  const reset = () => {
    controller.current?.abort()
    setState(IDLE)
  }

  return { state, run, reset }
}
