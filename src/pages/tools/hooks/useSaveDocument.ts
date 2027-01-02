import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { queryKeys } from '../../../shared/utils/api/queryKeys'
import { storePdf, type StoredPdf } from '../../../shared/utils/api/uploadPdf'

export type SaveState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'saved'; stored: StoredPdf }
  | { status: 'failed'; error: unknown }

/**
 * Stores a tool's result as a document. It isn't a mutation because the
 * mutation cache would keep the whole file.
 */
export const useSaveDocument = () => {
  const queryClient = useQueryClient()
  const [state, setState] = useState<SaveState>({ status: 'idle' })

  /** Gives whether the file is stored now. */
  const save = async (file: File, onStored?: (stored: StoredPdf) => void): Promise<boolean> => {
    setState({ status: 'saving' })
    try {
      const stored = await storePdf(file)
      setState({ status: 'saved', stored })
      onStored?.(stored)
      void queryClient.invalidateQueries({ queryKey: queryKeys.files })
      return true
    } catch (error) {
      setState({ status: 'failed', error })
      return false
    }
  }

  return { state, save }
}
