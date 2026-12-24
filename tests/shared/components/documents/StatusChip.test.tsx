import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import StatusChip from '@/shared/components/documents/StatusChip'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('StatusChip', () => {
  it('shows a dot for a status without progress', () => {
    const { container } = render(<StatusChip status={{ label: 'Translated', tone: 'success', progress: null }} shape="square" size="md" />)
    expect(container).toHaveTextContent('Translated')
    expect(container.querySelector('[aria-hidden]')).toBeInTheDocument()
  })

  it('shows a bar for work under way', () => {
    const { container } = render(<StatusChip status={{ label: 'Running 40%', tone: 'info', progress: 0.4 }} />)
    expect(container.querySelector('span[style]')).toHaveStyle({ width: '40%' })
  })
})
