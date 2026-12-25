import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SaveIndicator from '@/pages/document/components/SaveIndicator'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { useTextEdits } from '@/pages/document/stores/useTextEdits'

beforeEach(() => useTextEdits.setState({ runId: 'r1', saves: {}, retries: {}, pendingPages: [], touched: false }))

describe('SaveIndicator', () => {
  it('says nothing before anything was saved or tried', () => {
    render(<SaveIndicator />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('says it saved once everything is saved', () => {
    useTextEdits.setState({ touched: true })
    render(<SaveIndicator />)
    expect(screen.getByRole('status')).toHaveTextContent(OVERVIEW_COPY.saved)
  })

  it('says it is saving', () => {
    useTextEdits.setState({ touched: true, saves: { b1: 'saving' } })
    render(<SaveIndicator />)
    expect(screen.getByRole('status')).toHaveTextContent(OVERVIEW_COPY.saving)
  })

  it('follows the store as the saves finish', () => {
    render(<SaveIndicator />)
    act(() => useTextEdits.getState().setSave('b1', 'saving'))
    expect(screen.getByRole('status')).toHaveTextContent(OVERVIEW_COPY.saving)
    act(() => useTextEdits.getState().setSave('b1', null))
    expect(screen.getByRole('status')).toHaveTextContent(OVERVIEW_COPY.saved)
  })

  it('says a save failed, ahead of the saves under way, and retries every failed block', async () => {
    const first = vi.fn()
    const second = vi.fn()
    useTextEdits.setState({ touched: true, saves: { b1: 'failed', b2: 'saving', b3: 'failed' }, retries: { b1: first, b3: second } })
    render(<SaveIndicator />)
    expect(screen.getByRole('status')).toHaveTextContent(OVERVIEW_COPY.saveFailed)
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.retrySave }))
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })
})
