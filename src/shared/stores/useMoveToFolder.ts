import { create } from 'zustand'
import type { PdfFile } from '../models/api'

type MoveToFolderState = {
  /** The document being moved; null keeps the dialog closed. */
  file: PdfFile | null
  /** One or more documents selected for a folder move. */
  files: PdfFile[]
  show: (file: PdfFile) => void
  showMany: (files: PdfFile[]) => void
  close: () => void
}

/** The "Move to folder" dialog, opened from any document's actions menu. */
export const useMoveToFolder = create<MoveToFolderState>()((set) => ({
  file: null,
  files: [],
  show: (file) => set({ file, files: [file] }),
  showMany: (files) => set({ file: files.length === 1 ? files[0] : null, files }),
  close: () => set({ file: null, files: [] }),
}))
