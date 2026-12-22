import { create } from 'zustand'

type DroppedPdfState = {
  /** A PDF dropped on another page, on its way to the translate page. */
  file: File | null
  setFile: (file: File | null) => void
}

/** Carries a dropped PDF to the translate page: a file can't go in the URL (PLAN.md §5.2). */
export const useDroppedPdf = create<DroppedPdfState>()((set) => ({
  file: null,
  setFile: (file) => set({ file }),
}))
