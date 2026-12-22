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

  const save = async (file: File) => {
    setState({ status: 'saving' })
    try {
      const stored = await storePdf(file)
      setState({ status: 'saved', stored })
      void queryClient.invalidateQueries({ queryKey: queryKeys.files })
    } catch (error) {
      setState({ status: 'failed', error })
    }
  }

  return { state, save }
}
