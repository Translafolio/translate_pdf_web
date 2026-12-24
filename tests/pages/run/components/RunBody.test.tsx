import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RunBody, { type RunBodyProps } from '@/pages/run/components/RunBody'
import { ApiError } from '@/shared/utils/api/ApiError'
import { makeFile, translatedRun } from '@support/factories'

const seen = vi.hoisted(() => ({}) as Record<string, Record<string, unknown>>)
vi.mock('@/pages/run/components/RunContent', () => ({
  default: (props: Record<string, unknown>) => {
    seen.content = props
    return <span>{`content of ${(props.run as { id: string }).id}`}</span>
  },
}))
vi.mock('@/pages/run/components/RunProblem', () => ({
  default: (props: { error: Error | null; onRetry: () => void }) => {
    seen.problem = props
    return <button type="button" onClick={props.onRetry}>{props.error ? 'problem: error' : 'problem: missing'}</button>
  },
}))

const show = (props: Partial<RunBodyProps> = {}) => {
  const onRetry = vi.fn()
  const view = render(<RunBody run={null} file={null} pending={false} error={null} onRetry={onRetry} {...props} />)
  return { onRetry, ...view }
}

beforeEach(() => {
  for (const key of Object.keys(seen)) delete seen[key]
})

describe('RunBody', () => {
  it('shows the run’s details', () => {
    const run = translatedRun()
    const file = makeFile()
    show({ run, file })
    expect(screen.getByText('content of run-1')).toBeInTheDocument()
    expect(seen.content).toEqual({ run, file })
  })

  it('starts the details over for another run', () => {
    const { rerender } = show({ run: translatedRun({ id: 'run-1' }) })
    rerender(<RunBody run={translatedRun({ id: 'run-2' })} file={null} pending={false} error={null} onRetry={vi.fn()} />)
    expect(screen.getByText('content of run-2')).toBeInTheDocument()
  })

  it('shows placeholders while the run loads', () => {
    const { container } = show({ pending: true })
    expect(container.children.length).toBe(3)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('says the run does not exist when there is no error', () => {
    show()
    expect(screen.getByText('problem: missing')).toBeInTheDocument()
  })

  it.each([404, 422])('says the run does not exist on a %s', (status) => {
    show({ error: new ApiError(status, null, null) })
    expect(screen.getByText('problem: missing')).toBeInTheDocument()
  })

  it('says it could not load on any other error, and retries', async () => {
    const error = new ApiError(500, null, null)
    const { onRetry } = show({ error })
    expect(seen.problem.error).toBe(error)
    await userEvent.click(screen.getByRole('button', { name: 'problem: error' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('treats an error that is not from the API as a failure to load', () => {
    show({ error: new Error('offline') })
    expect(screen.getByText('problem: error')).toBeInTheDocument()
  })

  it('shows the run even while it reloads or after a failed reload', () => {
    show({ run: translatedRun(), pending: true, error: new ApiError(500, null, null) })
    expect(screen.getByText('content of run-1')).toBeInTheDocument()
  })
})
