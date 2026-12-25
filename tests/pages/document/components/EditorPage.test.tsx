import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import EditorPage from '@/pages/document/components/EditorPage'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { usePageBlocks } from '@/pages/document/hooks/usePageBlocks'
import { useInView } from '@/shared/hooks/useInView'
import { ApiError } from '@/shared/utils/api/ApiError'
import { makeBlock } from '@support/factories'

vi.mock('@/pages/document/hooks/usePageBlocks', () => ({ usePageBlocks: vi.fn() }))
vi.mock('@/shared/hooks/useInView', () => ({ useInView: vi.fn() }))
vi.mock('@/pages/document/components/EditableBlock', () => ({
  default: ({ runId, block }: { runId: string; block: { id: string } }) => <p>{`block ${block.id} of ${runId}`}</p>,
}))

type Blocks = ReturnType<typeof usePageBlocks>
const refetch = vi.fn()
const answer = (blocks: Partial<Blocks>) => vi.mocked(usePageBlocks).mockReturnValue({ isPending: false, error: null, data: [], refetch, ...blocks } as unknown as Blocks)

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useInView).mockReturnValue(true)
})

describe('EditorPage', () => {
  it('shows the page under its divider, loading its blocks once it is in view', () => {
    answer({ data: [makeBlock(2, 1), makeBlock(2, 2)] })
    render(<EditorPage runId="run-1" page={2} />)
    expect(usePageBlocks).toHaveBeenCalledWith('run-1', 2, true)
    expect(screen.getByRole('region', { name: OVERVIEW_COPY.pageDivider(2) })).toBeInTheDocument()
    expect(screen.getByText('block b2-1 of run-1')).toBeInTheDocument()
    expect(screen.getByText('block b2-2 of run-1')).toBeInTheDocument()
  })

  it('waits to load the blocks while it is out of view', () => {
    vi.mocked(useInView).mockReturnValue(false)
    answer({ isPending: true })
    render(<EditorPage runId="run-1" page={1} />)
    expect(usePageBlocks).toHaveBeenCalledWith('run-1', 1, false)
  })

  it('shows placeholders while the blocks load', () => {
    answer({ isPending: true, data: undefined })
    const { container } = render(<EditorPage runId="run-1" page={1} />)
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(screen.queryByText(/^block /)).not.toBeInTheDocument()
  })

  it('says why the blocks did not load, and retries', async () => {
    answer({ error: new ApiError(500, null, null), data: undefined })
    render(<EditorPage runId="run-1" page={1} />)
    expect(screen.getByText(OVERVIEW_COPY.pageFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.retry }))
    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('says a page has no text', () => {
    answer({ data: [] })
    render(<EditorPage runId="run-1" page={1} />)
    expect(screen.getByText(OVERVIEW_COPY.pageEmpty)).toBeInTheDocument()
  })
})
