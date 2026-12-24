import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeTokenUsage } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import TokenUsageCard from '@/pages/activity/components/TokenUsageCard'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'

describe('TokenUsageCard', () => {
  it('totals the tokens of the last 30 days above the usage', async () => {
    mockGet({ '/users/me/token-usage': [makeTokenUsage(), makeTokenUsage({ step: 'ocr', model: 'gpt-y', prompt_tokens: 100, completion_tokens: 100 })] })
    await renderWithRouter(<TokenUsageCard />)
    expect(screen.getByRole('heading', { name: ACTIVITY_COPY.tokenUsage })).toBeInTheDocument()
    expect(await screen.findByText(/1,700 tokens in total/)).toBeInTheDocument()
    expect(screen.getByRole('table', { name: ACTIVITY_COPY.tokenUsage })).toBeInTheDocument()
  })

  it('has no total when no model was used', async () => {
    mockGet({ '/users/me/token-usage': [] })
    await renderWithRouter(<TokenUsageCard />)
    expect(await screen.findByText(ACTIVITY_COPY.tokenEmpty(30))).toBeInTheDocument()
    expect(screen.queryByText(/tokens in total/)).not.toBeInTheDocument()
  })

  it('reads the usage again after a failure', async () => {
    mockGet({ '/users/me/token-usage': () => { throw new Error('x') } })
    const { default: userEvent } = await import('@testing-library/user-event')
    await renderWithRouter(<TokenUsageCard />)
    expect(await screen.findByText(ACTIVITY_COPY.tokenFailed)).toBeInTheDocument()
    mockGet({ '/users/me/token-usage': [makeTokenUsage()] })
    await userEvent.click(screen.getByRole('button', { name: ACTIVITY_COPY.retry }))
    expect(await screen.findByText(/tokens in total/)).toBeInTheDocument()
  })
})
