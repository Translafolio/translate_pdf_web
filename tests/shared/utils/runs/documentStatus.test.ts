import { describe, expect, it } from 'vitest'
import { makeRun, step } from '@support/factories'
import {
  documentStatus,
  hasResult,
  languagePair,
  renderingProgress,
  runProgress,
  shortLanguage,
} from '@/shared/utils/runs/documentStatus'

const stepsWith = (...changes: Parameters<typeof step>[0][]) => changes.map((change) => step(change))

describe('progress', () => {
  it('is 0 for a run without steps', () => {
    expect(runProgress(makeRun({ steps: [] }))).toBe(0)
  })

  it('counts each step the same, finished steps as 1 and unknown totals as 0', () => {
    const run = makeRun({
      steps: stepsWith(
        { name: 'ocr', status: 'completed' },
        { name: 'translation', status: 'running', completed_pages: 1, total_pages: 4 },
        { name: 'rendering', status: 'running', completed_pages: 3, total_pages: null },
      ),
    })
    expect(runProgress(run)).toBeCloseTo((1 + 0.25 + 0) / 3)
  })

  it('never goes past 1', () => {
    const run = makeRun({ steps: stepsWith({ status: 'running', completed_pages: 9, total_pages: 4 }) })
    expect(runProgress(run)).toBe(1)
  })

  it('reads the rendering step alone, or 0 without one', () => {
    const rendering = step({ name: 'rendering', status: 'running', completed_pages: 1, total_pages: 2 })
    expect(renderingProgress(makeRun({ steps: [step(), rendering] }))).toBe(0.5)
    expect(renderingProgress(makeRun({ steps: [step()] }))).toBe(0)
  })
})

describe('languages', () => {
  it('shortens codes', () => {
    expect(shortLanguage('es-MX')).toBe('ES')
    expect(shortLanguage('jpn')).toBe('JPN')
    expect(shortLanguage('')).toBe('')
  })

  it('writes the pair of a run', () => {
    expect(languagePair(makeRun())).toBe('JA→EN')
  })
})

describe('documentStatus', () => {
  it('is original without a run', () => {
    expect(documentStatus(null)).toEqual({ kind: 'original', tone: 'neutral', label: 'Original', progress: null })
    expect(documentStatus(undefined).kind).toBe('original')
  })

  it('is queued', () => {
    expect(documentStatus(makeRun())).toMatchObject({ kind: 'queued', tone: 'warning', label: 'Queued' })
  })

  it('shows the share done while running', () => {
    const run = makeRun({ status: 'running', steps: stepsWith({ status: 'completed' }, { name: 'translation' }) })
    expect(documentStatus(run)).toMatchObject({ kind: 'running', tone: 'info', label: 'Translating 50%', progress: 0.5 })
  })

  it('shows the languages when translated', () => {
    expect(documentStatus(makeRun({ status: 'completed' }))).toMatchObject({
      kind: 'translated',
      tone: 'success',
      label: 'Translated · JA→EN',
    })
  })

  it('stays translated while edited pages render again', () => {
    const run = makeRun({
      status: 'completed',
      rendering: true,
      steps: stepsWith({ name: 'rendering', status: 'running', completed_pages: 1, total_pages: 4 }),
    })
    expect(documentStatus(run)).toMatchObject({ kind: 'updating', label: 'Translated · Updating PDF 25%', progress: 0.25 })
  })

  it('is failed or canceled', () => {
    expect(documentStatus(makeRun({ status: 'failed' }))).toMatchObject({ kind: 'failed', tone: 'danger' })
    expect(documentStatus(makeRun({ status: 'canceled' }))).toMatchObject({ kind: 'canceled', tone: 'neutral' })
  })
})

describe('hasResult', () => {
  it('is true for a completed run, or one that renders again', () => {
    expect(hasResult(makeRun({ status: 'completed' }))).toBe(true)
    expect(hasResult(makeRun({ status: 'running', rendering: true }))).toBe(true)
  })

  it('is false otherwise', () => {
    expect(hasResult(makeRun({ status: 'failed' }))).toBe(false)
    expect(hasResult(null)).toBe(false)
    expect(hasResult(undefined)).toBe(false)
  })
})
