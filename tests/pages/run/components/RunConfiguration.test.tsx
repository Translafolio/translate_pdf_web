import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RunConfiguration from '@/pages/run/components/RunConfiguration'
import { RUN_COPY } from '@/pages/run/constants/runCopy'
import { translatedRun } from '@support/factories'

const value = (label: string) => screen.getByText(label).nextElementSibling as HTMLElement

describe('RunConfiguration', () => {
  it('lists the options the run was started with', () => {
    render(<RunConfiguration run={translatedRun()} pageCount={10} />)
    expect(value(RUN_COPY.pagesOption)).toHaveTextContent('All 10 pages')
    expect(value(RUN_COPY.documentType)).not.toBeEmptyDOMElement()
    expect(value(RUN_COPY.ocrEngine)).not.toBeEmptyDOMElement()
    expect(value(RUN_COPY.ocrQuality)).not.toBeEmptyDOMElement()
    expect(value(RUN_COPY.cache)).toHaveTextContent(RUN_COPY.cacheAllowed)
    expect(value(RUN_COPY.runId)).toHaveTextContent('run-1')
  })

  it('says all pages when the document is unknown', () => {
    render(<RunConfiguration run={translatedRun()} pageCount={null} />)
    expect(value(RUN_COPY.pagesOption)).toHaveTextContent(RUN_COPY.allPages(null))
  })

  it('lists the chosen pages', () => {
    const run = translatedRun()
    render(<RunConfiguration run={{ ...run, options: { ...run.options, pages: [1, 2, 3, 7] } }} pageCount={10} />)
    expect(value(RUN_COPY.pagesOption)).toHaveTextContent('1–3, 7')
  })

  it('treats an empty list of pages as all of them', () => {
    const run = translatedRun()
    render(<RunConfiguration run={{ ...run, options: { ...run.options, pages: [] } }} pageCount={4} />)
    expect(value(RUN_COPY.pagesOption)).toHaveTextContent('All 4 pages')
  })

  it('says when earlier results were not reused', () => {
    const run = translatedRun()
    render(<RunConfiguration run={{ ...run, options: { ...run.options, no_cache: true } }} pageCount={10} />)
    expect(value(RUN_COPY.cache)).toHaveTextContent(RUN_COPY.cacheOff)
  })

  it('says when the whole PDF came from the cache', () => {
    render(<RunConfiguration run={translatedRun({ cache_hit: true })} pageCount={10} />)
    expect(value(RUN_COPY.cache)).toHaveTextContent(RUN_COPY.cacheHit)
  })
})
