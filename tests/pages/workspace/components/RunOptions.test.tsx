import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RunOptions from '@/pages/workspace/components/RunOptions'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import type { Run } from '@/shared/models/api'
import { makeRun } from '@support/factories'
import { optionLabels } from '@/shared/utils/runs/optionLabels'

const show = (changes: Partial<Run> = {}, options: Partial<Run['options']> = {}) => {
  const run = makeRun({ ...changes, options: { ...makeRun().options, ...options } })
  render(<RunOptions run={run} />)
  return run
}
const valueOf = (term: string) => screen.getByText(term).nextElementSibling

describe('RunOptions', () => {
  it('is a list of what the run was asked to do', () => {
    show()
    expect(document.querySelector('dl')).toHaveAttribute('aria-label', WORKSPACE_COPY.options)
  })

  it('names the languages', () => {
    show()
    expect(valueOf(WORKSPACE_COPY.languages)).toHaveTextContent('JA→EN')
  })

  it('names the type, the engine and the quality', () => {
    const run = show({}, { document_type: 'manga', ocr_engine: 'llm_ocr', ocr_quality: 'high' })
    const labels = optionLabels(run.options)
    expect(valueOf(WORKSPACE_COPY.documentType)).toHaveTextContent(labels.documentType)
    expect(valueOf(WORKSPACE_COPY.ocr)).toHaveTextContent(`${labels.ocrEngine} · ${labels.ocrQuality}`)
  })

  it('lists the pages that were chosen', () => {
    show({}, { pages: [1, 2, 3, 7] })
    expect(valueOf(WORKSPACE_COPY.pagesOption)).toHaveTextContent('1–3, 7')
  })

  it('says all the pages when none were chosen, or the list is empty', () => {
    show({}, { pages: null })
    expect(valueOf(WORKSPACE_COPY.pagesOption)).toHaveTextContent(WORKSPACE_COPY.allPages)
  })

  it('says all the pages for an empty list', () => {
    show({}, { pages: [] })
    expect(valueOf(WORKSPACE_COPY.pagesOption)).toHaveTextContent(WORKSPACE_COPY.allPages)
  })

  it('says when the run came from the cache', () => {
    show({ cache_hit: true })
    expect(valueOf(WORKSPACE_COPY.cache)).toHaveTextContent(WORKSPACE_COPY.fromCache)
  })

  it('says nothing of the cache otherwise', () => {
    show({ cache_hit: false })
    expect(screen.queryByText(WORKSPACE_COPY.cache)).not.toBeInTheDocument()
  })

  it('says nothing of the cache while it is not known', () => {
    show({ cache_hit: null })
    expect(screen.queryByText(WORKSPACE_COPY.cache)).not.toBeInTheDocument()
  })
})
