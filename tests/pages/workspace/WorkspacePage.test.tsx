import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import WorkspacePage from '@/pages/workspace/WorkspacePage'
import type { PdfFile } from '@/shared/models/api'
import { makeFile } from '@support/factories'
import { renderPage } from '@support/renderPage'

const { query, fileIds, seen } = vi.hoisted(() => ({
  query: { data: undefined as unknown, error: null as unknown, refetch: vi.fn() },
  fileIds: [] as string[],
  seen: { workspace: null as null | PdfFile, problem: null as null | { error: unknown; onRetry: () => void } },
}))
vi.mock('@/shared/hooks/useFiles', () => ({
  useFile: (fileId: string) => {
    fileIds.push(fileId)
    return query
  },
}))
vi.mock('@/pages/workspace/components/Workspace', () => ({
  default: ({ file }: { file: PdfFile }) => {
    seen.workspace = file
    return `workspace-${file.id}`
  },
}))
vi.mock('@/pages/workspace/components/WorkspaceProblem', () => ({
  default: (props: { error: unknown; onRetry: () => void }) => {
    seen.problem = props
    return 'problem'
  },
}))

const show = () => renderPage(<WorkspacePage />, { path: '/documents/$fileId/view', url: '/documents/file-1/view' })

beforeEach(() => {
  vi.clearAllMocks()
  query.data = undefined
  query.error = null
  fileIds.length = 0
  seen.workspace = null
  seen.problem = null
})

describe('WorkspacePage', () => {
  it('asks for the document in the address', async () => {
    await show()
    expect(new Set(fileIds)).toEqual(new Set(['file-1']))
  })

  it('shows a placeholder while the document loads', async () => {
    const { container } = await show()
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument()
    expect(seen.workspace).toBeNull()
    expect(seen.problem).toBeNull()
  })

  it('opens the document in the workspace once it is there', async () => {
    const file = makeFile({ id: 'file-1' })
    query.data = file
    await show()
    expect(screen.getByText('workspace-file-1')).toBeInTheDocument()
    expect(seen.workspace).toBe(file)
  })

  it('says what went wrong, and loads the document again when asked', async () => {
    const error = new Error('gone')
    query.error = error
    await show()
    expect(screen.getByText('problem')).toBeInTheDocument()
    expect(seen.problem?.error).toBe(error)
    seen.problem?.onRetry()
    expect(query.refetch).toHaveBeenCalledTimes(1)
  })

  it('shows the problem even when an older copy of the document is there', async () => {
    query.data = makeFile({ id: 'file-1' })
    query.error = new Error('gone')
    await show()
    expect(screen.getByText('problem')).toBeInTheDocument()
    expect(seen.workspace).toBeNull()
  })
})
