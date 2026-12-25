import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeStorageUsage, MB } from '@support/factories'
import { Failure, mockGet, type Answer } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'
import StorageOverview from '@/pages/dashboard/components/StorageOverview'
import { DASHBOARD_COPY } from '@/pages/dashboard/constants/dashboardCopy'

const open = (usage: Answer = makeStorageUsage()) => {
  mockGet({ '/users/me/usage': usage })
  return renderWithRouter(<StorageOverview />)
}

describe('StorageOverview', () => {
  it('shows what is used of the quota, with a link to the details', async () => {
    await open()
    expect(await screen.findByText('of 100 MB · 3 files')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: DASHBOARD_COPY.storageDetails })).toHaveAttribute('href', '/storage')
    expect(screen.queryByText(DASHBOARD_COPY.storageFull)).not.toBeInTheDocument()
  })

  it('counts a single file in the singular', async () => {
    await open(makeStorageUsage({ file_count: 1 }))
    expect(await screen.findByText('of 100 MB · 1 file')).toBeInTheDocument()
  })

  it('warns when the space or the file count is nearly full', async () => {
    await open(makeStorageUsage({ used_bytes: 95 * MB, file_count: 95 }))
    expect(await screen.findByText(DASHBOARD_COPY.storageFull)).toBeInTheDocument()
    expect(screen.getByText(DASHBOARD_COPY.storageFilesFull('100'))).toBeInTheDocument()
  })

  it('shows a placeholder while it loads', async () => {
    await open(() => new Promise(() => undefined))
    expect(screen.getByRole('heading', { name: DASHBOARD_COPY.storage })).toBeInTheDocument()
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()
  })

  it('says it could not load', async () => {
    await open(new Failure(500))
    expect(await screen.findByText(DASHBOARD_COPY.storageFailed)).toBeInTheDocument()
  })
})
