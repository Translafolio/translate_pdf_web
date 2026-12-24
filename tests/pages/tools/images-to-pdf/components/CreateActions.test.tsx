import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'
import CreateActions from '@/pages/tools/images-to-pdf/components/CreateActions'
import { IMAGES_COPY } from '@/pages/tools/images-to-pdf/constants/imagesCopy'
import type { ToolRunState } from '@/pages/tools/hooks/useToolRun'
import { toolErrorMessage } from '@/pages/tools/utils/toolErrorMessage'

const show = (state: ToolRunState = { status: 'idle' }, imageCount = 2) => {
  const onCreate = vi.fn()
  const onCancel = vi.fn()
  render(<CreateActions state={state} imageCount={imageCount} onCreate={onCreate} onCancel={onCancel} />)
  return { onCreate, onCancel }
}
const create = () => screen.getByRole('button', { name: IMAGES_COPY.create })
const createTranslate = () => screen.getByRole('button', { name: IMAGES_COPY.createTranslate })

describe('CreateActions', () => {
  it('creates the PDF', async () => {
    const { onCreate } = show()
    await userEvent.click(create())
    expect(onCreate).toHaveBeenCalledWith(false)
  })

  it('creates the PDF and translates it', async () => {
    const { onCreate } = show()
    await userEvent.click(createTranslate())
    expect(onCreate).toHaveBeenCalledWith(true)
  })

  it('says the files are sent to the server', () => {
    show()
    expect(screen.getByText(TOOL_RUN_COPY.privacy)).toBeInTheDocument()
  })

  it('has nothing to create without images', () => {
    show({ status: 'idle' }, 0)
    expect(create()).toBeDisabled()
    expect(createTranslate()).toBeDisabled()
  })

  it('shows neither progress nor a problem while idle', () => {
    show()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: TOOL_RUN_COPY.cancel })).not.toBeInTheDocument()
  })

  it('shows the progress while running, and can cancel', async () => {
    const { onCancel } = show({ status: 'running', upload: { loaded: 25, total: 100 } })
    expect(screen.getByRole('progressbar', { name: TOOL_RUN_COPY.progress })).toHaveAttribute('aria-valuenow', '25')
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.cancel }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('does not start a second request while running', () => {
    show({ status: 'running', upload: null })
    expect(create()).toBeDisabled()
    expect(createTranslate()).toBeDisabled()
  })

  it('says what went wrong, and lets it be tried again', async () => {
    const error = new Error('offline')
    const { onCreate } = show({ status: 'failed', error })
    expect(screen.getByText(TOOL_RUN_COPY.failed)).toBeInTheDocument()
    expect(screen.getByText(toolErrorMessage(error, 2))).toBeInTheDocument()
    await userEvent.click(create())
    expect(onCreate).toHaveBeenCalledWith(false)
  })
})
