import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { PdfFile, Run } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { downloadPdf, translatedFileName } from '../utils/api/downloadPdf'
import { errorMessage } from '../utils/api/errorMessage'
import { queryKeys } from '../utils/api/queryKeys'
import { shortLanguage } from '../utils/runs/documentStatus'
import { useFolders } from './useFolders'

/** Downloads of originals and translations, with the last failure to show. */
export const useDocumentDownloads = () => {
  const [error, setError] = useState<string | null>(null)

  const run = async (path: string, name: string) => {
    setError(null)
    try {
      await downloadPdf(path, name)
    } catch (caught) {
      setError(errorMessage(caught))
    }
  }

  return {
    error,
    clearError: () => setError(null),
    original: (file: PdfFile) => run(`/files/${encodeURIComponent(file.id)}/content`, file.name),
    translation: (file: PdfFile, latest: Run) =>
      run(
        `/runs/${encodeURIComponent(latest.id)}/result`,
        translatedFileName(file.name, shortLanguage(latest.options.target_language)),
      ),
  }
}

/** Deletes a file with its runs, and takes it out of its local folder. Refused while a run is active (`run_active`). */
export const useDeleteFile = () => {
  const queryClient = useQueryClient()
  const folders = useFolders()
  return useMutation({
    mutationFn: (file: PdfFile) =>
      unwrap(apiClient.DELETE('/files/{file_id}', { params: { path: { file_id: file.id } } })),
    onSuccess: (_, file) => {
      folders.move(file.id, null)
      queryClient.removeQueries({ queryKey: queryKeys.thumbnail(file.id) })
      queryClient.removeQueries({ queryKey: queryKeys.file(file.id) })
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.files }),
        queryClient.invalidateQueries({ queryKey: queryKeys.runs }),
      ])
    },
  })
}
