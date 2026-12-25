import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeRun } from '@support/factories'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import DocumentStatusChip from '@/shared/components/documents/DocumentStatusChip'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

const completed = makeRun({ status: 'completed' })

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('DocumentStatusChip', () => {
  it('takes the status from the latest run of a file', () => {
    const { rerender, container } = render(<DocumentStatusChip run={null} />)
    expect(container).toHaveTextContent('Original')
    rerender(<DocumentStatusChip run={completed} />)
    expect(container).toHaveTextContent('Translated')
  })
})
