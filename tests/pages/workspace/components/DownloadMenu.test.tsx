import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DownloadMenu from '@/pages/workspace/components/DownloadMenu'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import type { PdfFile, Run } from '@/shared/models/api'
import { completedRun, makeFile } from '@support/factories'

const file = makeFile({ id: 'file-1' }) as PdfFile
const show = (run: Run | null = completedRun()) => {
  const onOriginal = vi.fn()
  const onTranslation = vi.fn()
  render(<DownloadMenu file={file} run={run} onOriginal={onOriginal} onTranslation={onTranslation} />)
  return { onOriginal, onTranslation }
}
const open = () => userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.download }))

describe('DownloadMenu', () => {
  it('is a button that opens a menu', async () => {
    show()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await open()
    expect(await screen.findByRole('menu')).toBeInTheDocument()
  })

  it('offers the original and the translation', async () => {
    show()
    await open()
    expect(await screen.findByRole('menuitem', { name: WORKSPACE_COPY.downloadOriginal })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: WORKSPACE_COPY.downloadTranslated })).toBeInTheDocument()
  })

  it('downloads the original', async () => {
    const { onOriginal, onTranslation } = show()
    await open()
    await userEvent.click(await screen.findByRole('menuitem', { name: WORKSPACE_COPY.downloadOriginal }))
    expect(onOriginal).toHaveBeenCalledWith(file)
    expect(onTranslation).not.toHaveBeenCalled()
  })

  it('downloads the translation of the run', async () => {
    const run = completedRun()
    const { onOriginal, onTranslation } = show(run)
    await open()
    await userEvent.click(await screen.findByRole('menuitem', { name: WORKSPACE_COPY.downloadTranslated }))
    expect(onTranslation).toHaveBeenCalledWith(file, run)
    expect(onOriginal).not.toHaveBeenCalled()
  })

  it('offers only the original without a run', async () => {
    show(null)
    await open()
    expect(await screen.findByRole('menuitem', { name: WORKSPACE_COPY.downloadOriginal })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: WORKSPACE_COPY.downloadTranslated })).not.toBeInTheDocument()
  })
})
