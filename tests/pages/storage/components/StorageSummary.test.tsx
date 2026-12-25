import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StorageSummary from '@/pages/storage/components/StorageSummary'
import { STORAGE_COPY } from '@/pages/storage/constants/storageCopy'
import { MB, makeStorageUsage } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { createQueryWrapper } from '@support/queryWrapper'

const show = (usage: object | Failure | (() => Promise<never>) = makeStorageUsage({ page_count: 1234, edited_bytes: 2 * MB })) => {
  mockGet({ '/users/me/usage': usage as never })
  return render(<StorageSummary />, { wrapper: createQueryWrapper().wrapper })
}
const stat = (label: string) => screen.getByText(label).nextElementSibling as HTMLElement

describe('StorageSummary', () => {
  it('shows the space used', async () => {
    show()
    expect(await screen.findByText('10.0 MB of 100 MB')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: STORAGE_COPY.usage })).toBeInTheDocument()
  })

  it('shows what fills it', async () => {
    show()
    await screen.findByText('10.0 MB of 100 MB')
    expect(stat(STORAGE_COPY.documents)).toHaveTextContent('3 of 100')
    expect(stat(STORAGE_COPY.pages)).toHaveTextContent('1,234')
    expect(stat(STORAGE_COPY.originals)).toHaveTextContent('7.0 MB')
    expect(stat(STORAGE_COPY.edited)).toHaveTextContent('2.0 MB')
    expect(stat(STORAGE_COPY.extracted)).toHaveTextContent('1.0 MB')
  })

  it('measures the quota on a meter, with its warning levels', async () => {
    show()
    const meter = await screen.findByRole('meter', { name: STORAGE_COPY.usageLabel })
    expect(meter).toHaveAttribute('max', String(100 * MB))
    expect(meter).toHaveAttribute('value', String(10 * MB))
    expect(meter).toHaveAttribute('low', String(75 * MB))
    expect(meter).toHaveAttribute('high', String(90 * MB))
    expect(meter).not.toHaveAttribute('data-level')
  })

  it('marks the meter when the quota is nearly used', async () => {
    show(makeStorageUsage({ used_bytes: 90 * MB }))
    expect(await screen.findByRole('meter', { name: STORAGE_COPY.usageLabel })).toHaveAttribute('data-level', 'high')
  })

  it('does not mark the meter just under the threshold, or for an account with no quota', async () => {
    show(makeStorageUsage({ used_bytes: 89 * MB }))
    expect(await screen.findByRole('meter')).not.toHaveAttribute('data-level')
  })

  it('handles an account with no quota', async () => {
    show(makeStorageUsage({ max_bytes: 0, used_bytes: 0 }))
    expect(await screen.findByRole('meter', { name: STORAGE_COPY.usageLabel })).not.toHaveAttribute('data-level')
  })

  it('caps the share at the whole quota', async () => {
    show(makeStorageUsage({ used_bytes: 120 * MB }))
    expect(await screen.findByRole('meter')).toHaveAttribute('data-level', 'high')
  })

  it('shows a placeholder while it loads', () => {
    show(() => new Promise<never>(() => undefined))
    expect(screen.queryByRole('meter')).not.toBeInTheDocument()
    expect(screen.queryByText(STORAGE_COPY.usageFailed)).not.toBeInTheDocument()
  })

  it('says it could not load the totals', async () => {
    show(new Failure(500))
    expect(await screen.findByText(STORAGE_COPY.usageFailed)).toBeInTheDocument()
    expect(screen.queryByRole('meter')).not.toBeInTheDocument()
  })
})
