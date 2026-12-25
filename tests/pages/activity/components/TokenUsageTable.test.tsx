import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeTokenUsage } from '@support/factories'
import TokenUsageTable from '@/pages/activity/components/TokenUsageTable'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'

describe('TokenUsageTable', () => {
  it('has a row per step and model, with its calls and tokens', () => {
    render(
      <TokenUsageTable
        usage={[makeTokenUsage(), makeTokenUsage({ step: 'ocr', provider: 'anthropic', model: 'claude-y', prompt_tokens: 100, completion_tokens: 100, calls: 1 })]}
      />,
    )
    const table = screen.getByRole('table', { name: ACTIVITY_COPY.tokenUsage })
    expect(within(table).getAllByRole('row')).toHaveLength(3)
    const translation = within(table).getByRole('row', { name: /gpt-x/ })
    expect(translation).toHaveTextContent('OpenAI')
    expect(translation).toHaveTextContent('1,000')
    expect(translation).toHaveTextContent('500')
    expect(translation).toHaveTextContent('1,500')
    expect(within(table).getByRole('row', { name: /claude-y/ })).toHaveTextContent('Anthropic')
  })

  it('draws each total as a share of the largest', () => {
    const { container } = render(<TokenUsageTable usage={[makeTokenUsage(), makeTokenUsage({ model: 'small', prompt_tokens: 300, completion_tokens: 0 })]} />)
    const widths = [...container.querySelectorAll('[style]')].map((bar) => (bar as HTMLElement).style.width)
    expect(widths).toContain('100%')
    expect(widths).toContain('20%')
  })

  it('does not divide by zero when nothing was used', () => {
    const { container } = render(<TokenUsageTable usage={[makeTokenUsage({ prompt_tokens: 0, completion_tokens: 0 })]} />)
    expect((container.querySelector('[style]') as HTMLElement).style.width).toBe('0%')
  })
})
