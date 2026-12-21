import { create } from 'zustand'
import type { PdfFile } from '../models/api'

/** What the dialog opens with: nothing, a PDF the user dropped, or a stored file. */
export type TranslateTarget = { kind: 'none' } | { kind: 'upload'; file: File } | { kind: 'stored'; file: PdfFile }

type TranslateDialogState = {
  open: boolean
  target: TranslateTarget
  /** Bumped on every open, so the form starts fresh each time. */
  session: number
  show: (target?: TranslateTarget) => void
  setOpen: (open: boolean) => void
}

/** The translate dialog, opened from anywhere: rail, dashboard, row menus, drops (PLAN.md §5.2). */
export const useTranslateDialog = create<TranslateDialogState>()((set) => ({
  open: false,
  target: { kind: 'none' },
  session: 0,
  show: (target = { kind: 'none' }) => set((state) => ({ open: true, target, session: state.session + 1 })),
  setOpen: (open) => set({ open }),
}))
