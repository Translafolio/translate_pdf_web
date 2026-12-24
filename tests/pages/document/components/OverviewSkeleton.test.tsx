import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import OverviewSkeleton from '@/pages/document/components/OverviewSkeleton'

describe('OverviewSkeleton', () => {
  it('stands in for the overview while it loads', () => {
    const { container } = render(<OverviewSkeleton />)
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
  })
})
