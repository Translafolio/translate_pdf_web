import { create } from 'zustand'

export const modes = ['system', 'light', 'dark'] as const
export const accents = ['teal', 'blue', 'purple', 'orange'] as const
const prefix = 'translafolio.appearance.'

function read<T extends string>(key: string, choices: readonly T[]): T {
  try {
    const saved = localStorage.getItem(prefix + key)
    return choices.find((choice) => choice === saved) ?? choices[0]
  } catch {
    return choices[0]
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(prefix + key, value)
  } catch {
    // The preference still works for this session when storage is disabled.
  }
}

type Mode = (typeof modes)[number]
type Accent = (typeof accents)[number]

export const useAppearance = create<{
  mode: Mode
  accent: Accent
  setMode: (mode: Mode) => void
  setAccent: (accent: Accent) => void
}>((set) => ({
  mode: read('mode', modes),
  accent: read('accent', accents),
  setMode(mode) {
    save('mode', mode)
    set({ mode })
  },
  setAccent(accent) {
    save('accent', accent)
    set({ accent })
  },
}))
