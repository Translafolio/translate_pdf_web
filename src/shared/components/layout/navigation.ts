import { SHELL_LABELS } from '../../constants/shellLabels'

export type ShellSection = 'home' | 'documents' | 'activity' | 'models' | 'tools' | 'settings'

export const SECTION_TITLES: Record<ShellSection, string> = {
  home: SHELL_LABELS.home,
  documents: SHELL_LABELS.documents,
  activity: SHELL_LABELS.activity,
  models: SHELL_LABELS.models,
  tools: SHELL_LABELS.tools,
  settings: SHELL_LABELS.settings,
}

const SECTION_BY_SEGMENT: Record<string, ShellSection> = {
  documents: 'documents',
  storage: 'documents',
  translate: 'documents',
  activity: 'activity',
  models: 'models',
  tools: 'tools',
  settings: 'settings',
}

/** The shell section a path belongs to, from its first segment. */
export const sectionForPath = (pathname: string): ShellSection => {
  const segment = pathname.split('/')[1] ?? ''
  return SECTION_BY_SEGMENT[segment] ?? 'home'
}
