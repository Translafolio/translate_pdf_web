import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DeleteCredentialDialog from '@/pages/models/components/DeleteCredentialDialog'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import type { LlmCredential } from '@/shared/models/api'
import { makeCredential } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const show = (credential: LlmCredential | null = makeCredential()) => {
  const onClose = vi.fn()
  const { wrapper } = createQueryWrapper()
  const view = render(<DeleteCredentialDialog credential={credential} onClose={onClose} />, { wrapper })
  return { onClose, ...view }
}
const confirm = () => userEvent.click(screen.getByRole('button', { name: MODELS_COPY.deleteConfirm }))

describe('DeleteCredentialDialog', () => {
  it('stays closed without a credential', () => {
    show(null)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks to confirm, naming the credential', async () => {
    show()
    expect(await screen.findByRole('dialog', { name: MODELS_COPY.deleteTitle })).toBeInTheDocument()
    expect(screen.getByText(MODELS_COPY.deleteText('Work OpenAI'))).toBeInTheDocument()
  })

  it('deletes the credential once confirmed, and closes', async () => {
    const del = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    const { onClose } = show()
    await confirm()
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(del).toHaveBeenCalledWith('/llm-credentials/{credential_id}', { params: { path: { credential_id: 'c1' } } })
  })

  it('does not delete when canceled, or closed with Escape', async () => {
    const del = spyApi('DELETE')
    const { onClose } = show()
    await userEvent.click(await screen.findByRole('button', { name: MODELS_COPY.cancel }))
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
    expect(del).not.toHaveBeenCalled()
  })

  it('explains when the model settings still use the credential, and cannot try again', async () => {
    spyApi('DELETE').mockReturnValue(apiFailed(409, 'credential_in_use'))
    const { onClose } = show()
    await confirm()
    expect(await screen.findByText(MODELS_COPY.inUse)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: MODELS_COPY.deleteConfirm })).toBeDisabled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('shows any other failure, and can try again', async () => {
    spyApi('DELETE').mockReturnValue(apiFailed(500))
    show()
    await confirm()
    expect(await screen.findByText(MODELS_COPY.deleteFailed)).toBeInTheDocument()
    expect(screen.queryByText(MODELS_COPY.inUse)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: MODELS_COPY.deleteConfirm })).toBeEnabled()
  })

  it('forgets the failure when it is closed', async () => {
    spyApi('DELETE').mockReturnValue(apiFailed(500))
    const { onClose } = show()
    await confirm()
    await screen.findByText(MODELS_COPY.deleteFailed)
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.cancel }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(MODELS_COPY.deleteFailed)).not.toBeInTheDocument()
  })
})
