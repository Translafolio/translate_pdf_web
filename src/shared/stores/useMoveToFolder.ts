import { create } from 'zustand'
import type { PdfFile } from '../models/api'

type MoveToFolderState = {
  /** The document being moved; null keeps the dialog closed. */
  file: PdfFile | null
  show: (file: PdfFile) => void
  close: () => void
}

/** The "Move to folder" dialog, opened from any document's actions menu. */
export const useMoveToFolder = create<MoveToFolderState>()((set) => ({
  file: null,
  show: (file) => set({ file }),
  close: () => set({ file: null }),
}))
