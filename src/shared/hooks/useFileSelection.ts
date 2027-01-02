import { useState } from 'react'
import type { PdfFile } from '../models/api'

/** Preserve selection order for the queue, using current metadata and excluding removed files. */
export const useFileSelection = (files: PdfFile[]) => {
  const [ids, setIds] = useState<string[]>([])
  const byId = new Map(files.map((file) => [file.id, file]))
  const selectedFiles = ids.map((id) => byId.get(id)).filter((file) => file !== undefined)
  const selectedIds = new Set(selectedFiles.map((file) => file.id))
  const toggleSelected = (file: PdfFile, checked: boolean) =>
    setIds((current) => {
      const remaining = current.filter((id) => id !== file.id)
      return checked ? [...remaining, file.id] : remaining
    })
  return { selectedFiles, selectedIds, toggleSelected, clear: () => setIds([]) }
}
