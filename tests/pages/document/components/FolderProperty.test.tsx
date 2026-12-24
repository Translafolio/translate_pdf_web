import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import FolderProperty from '@/pages/document/components/FolderProperty'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import type { Folder } from '@/shared/models/api'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import { makeFile } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'

const alpha = { id: 'f1', name: 'Alpha', file_count: 1 } as Folder

beforeEach(() => useMoveToFolder.getState().close())

describe('FolderProperty', () => {
  it('links to the folder', async () => {
    await renderWithRouter(<FolderProperty file={makeFile({ folder_id: 'f1' })} folder={alpha} />)
    expect(await screen.findByRole('link', { name: 'Alpha' })).toHaveAttribute('href', '/documents?folder=f1')
  })

  it('says the document is in no folder', async () => {
    await renderWithRouter(<FolderProperty file={makeFile({ folder_id: null })} folder={null} />)
    expect(await screen.findByText(OVERVIEW_COPY.noFolder)).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows a dash for a folder that is not loaded', async () => {
    await renderWithRouter(<FolderProperty file={makeFile({ folder_id: 'f1' })} folder={null} />)
    expect(await screen.findByText(OVERVIEW_COPY.none)).toBeInTheDocument()
  })

  it('opens the move dialog for the document', async () => {
    const file = makeFile({ id: 'file-1' })
    await renderWithRouter(<FolderProperty file={file} folder={null} />)
    await userEvent.click(await screen.findByRole('button', { name: OVERVIEW_COPY.move }))
    expect(useMoveToFolder.getState().file).toBe(file)
  })
})
