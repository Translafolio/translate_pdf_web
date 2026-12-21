/** What a file's status chip shows, derived from its latest run (PLAN.md §6.1). */
export type DocumentStatusKind =
  | 'original'
  | 'queued'
  | 'running'
  | 'translated'
  | 'updating'
  | 'failed'
  | 'canceled'

export type DocumentStatus = {
  kind: DocumentStatusKind
  label: string
  tone: 'info' | 'success' | 'warning' | 'neutral' | 'danger'
  /** From 0 to 1 while work is under way; null otherwise. */
  progress: number | null
}
