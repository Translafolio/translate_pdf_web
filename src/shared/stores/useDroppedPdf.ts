import { create } from 'zustand'

import type { PdfFile } from '../models/api'

type DroppedPdfState = {
  /** A PDF dropped on another page, on its way to the translate page. */
  files: File[]
  stored: PdfFile[]
  setFiles: (files: File[]) => void
  setStored: (stored: PdfFile[]) => void
  file: File | null
  setFile: (file: File | null) => void
}

/** Carries a dropped PDF to the translate page: a file can't go in the URL (PLAN.md §5.2). */
export const useDroppedPdf = create<DroppedPdfState>()((set) => ({
  file: null,
  files: [],
  stored: [],
  setFiles: (files) => set({ files, file: files[0], stored: [] }),
  setStored: (stored) => set({ files: [], file: null, stored }),
  setFile: (file) => set({ file, files: file ? [file] : [], stored: [] }),
}))
