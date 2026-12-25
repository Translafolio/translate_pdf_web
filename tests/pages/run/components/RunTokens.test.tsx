import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RunTokens from '@/pages/run/components/RunTokens'
import { RUN_COPY } from '@/pages/run/constants/runCopy'
import { makeRun, makeTokenUsage, step, translatedRun } from '@support/factories'

describe('RunTokens', () => {
  it('totals the tokens of the whole run', () => {
    render(<RunTokens run={translatedRun({ token_usage: [makeTokenUsage(), makeTokenUsage({ step: 'ocr', calls: 1 })] })} />)
    expect(screen.getByText(`${RUN_COPY.tokensTotal}:`)).toBeInTheDocument()
    expect(screen.getByText(/3,000 tokens \(2,000 prompt, 1,000 completion\) in 4 calls/)).toBeInTheDocument()
  })

  it('notes the calls that did not report their tokens', () => {
    render(<RunTokens run={translatedRun({ token_usage: [makeTokenUsage({ unreported_calls: 1 })] })} />)
    expect(screen.getByText(/1 of 3/)).toBeInTheDocument()
  })

  it('has no note when every call reported its tokens', () => {
    render(<RunTokens run={translatedRun()} />)
    expect(screen.queryByText(/came back without/)).not.toBeInTheDocument()
  })

  it('says a finished run that used no tokens came from the cache', () => {
    render(<RunTokens run={translatedRun({ token_usage: [], cache_hit: true })} />)
    expect(screen.getByText(RUN_COPY.tokensCached)).toBeInTheDocument()
  })

  it('says no tokens were recorded when a finished run did not come from the cache', () => {
    render(<RunTokens run={translatedRun({ token_usage: [], steps: [step({ total_pages: null })] })} />)
    expect(screen.getByText(RUN_COPY.tokensNone)).toBeInTheDocument()
  })

  it('does not call a failed run cached, whatever its steps say', () => {
    render(<RunTokens run={translatedRun({ token_usage: [], status: 'failed', cache_hit: true })} />)
    expect(screen.getByText(RUN_COPY.tokensNone)).toBeInTheDocument()
  })

  it('says nothing while the run is under way without tokens', () => {
    const { container } = render(<RunTokens run={makeRun({ status: 'running' })} />)
    expect(container).toBeEmptyDOMElement()
  })
})
