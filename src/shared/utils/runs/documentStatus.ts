import { DOCUMENT_STATUS_LABELS } from '../../constants/runLabels'
import type { Run, RunStep } from '../../models/api'
import type { DocumentStatus, DocumentStatusKind } from '../../models/documentStatus'

const stepShare = (step: RunStep) => {
  if (step.status === 'completed') return 1
  if (!step.total_pages) return 0
  return Math.min(1, step.completed_pages / step.total_pages)
}

/** Share of the whole run that is done, from 0 to 1. Each step counts the same. */
export const runProgress = (run: Run) =>
  run.steps.length === 0 ? 0 : run.steps.reduce((sum, step) => sum + stepShare(step), 0) / run.steps.length

/** Share of the rendering step that is done, while edited pages are rendered again. */
export const renderingProgress = (run: Run) => {
  const step = run.steps.find((candidate) => candidate.name === 'rendering')
  return step ? stepShare(step) : 0
}

/** "es-MX" → "ES"; "jpn" → "JPN". */
export const shortLanguage = (code: string) => (code.split('-')[0] ?? code).toUpperCase()

export const languagePair = (run: Run) =>
  `${shortLanguage(run.options.source_language)}→${shortLanguage(run.options.target_language)}`

const percent = (share: number) => `${Math.round(share * 100)}%`

const describe = (kind: DocumentStatusKind, tone: DocumentStatus['tone'], label?: string, progress: number | null = null) => ({
  kind,
  tone,
  label: label ?? DOCUMENT_STATUS_LABELS[kind],
  progress,
})

/**
 * The chip for a file, from its latest run (PLAN.md §6.1). `rendering` is
 * checked before `status`: a run whose edited pages render again still has
 * its result, so it stays "Translated".
 */
export const documentStatus = (run: Run | null | undefined): DocumentStatus => {
  if (!run) return describe('original', 'neutral')
  if (run.rendering) {
    const share = renderingProgress(run)
    return describe(
      'updating',
      'success',
      `${DOCUMENT_STATUS_LABELS.translated} · ${DOCUMENT_STATUS_LABELS.updating} ${percent(share)}`,
      share,
    )
  }
  switch (run.status) {
    case 'queued':
      return describe('queued', 'warning')
    case 'running': {
      const share = runProgress(run)
      return describe('running', 'info', `${DOCUMENT_STATUS_LABELS.running} ${percent(share)}`, share)
    }
    case 'completed':
      return describe('translated', 'success', `${DOCUMENT_STATUS_LABELS.translated} · ${languagePair(run)}`)
    case 'failed':
      return describe('failed', 'danger')
    case 'canceled':
      return describe('canceled', 'neutral')
  }
}

/** Whether a translated PDF can be downloaded for this run. */
export const hasResult = (run: Run | null | undefined) => Boolean(run && (run.status === 'completed' || run.rendering))
