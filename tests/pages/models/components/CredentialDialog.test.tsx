import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CredentialDialog from '@/pages/models/components/CredentialDialog'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import type { LlmCredential } from '@/shared/models/api'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { makeCredential } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const input = { name: 'Home', provider: 'openai', base_url: null, verify_tls: true, api_key: 'sk-1' }
const setError = vi.fn()
const mounted = vi.fn()
vi.mock('@/pages/models/components/CredentialForm', () => ({
  default: ({ id, credential, onSubmit }: { id: string; credential: LlmCredential | null; onSubmit: (input: object, form: { setError: typeof setError }) => void }) => {
    mounted(credential?.id ?? null)
    return (
      <form
        id={id}
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(input, { setError })
        }}
      >
        {credential?.name ?? 'new form'}
      </form>
    )
  },
}))

const show = (open = true, credential: LlmCredential | null = null) => {
  const onClose = vi.fn()
  const { wrapper } = createQueryWrapper()
  const view = render(<CredentialDialog open={open} credential={credential} onClose={onClose} />, { wrapper })
  return { onClose, ...view }
}
const save = () => userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: MODELS_COPY.save }))

beforeEach(() => vi.clearAllMocks())

describe('CredentialDialog', () => {
  it('stays closed, without its form', () => {
    show(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(mounted).not.toHaveBeenCalled()
  })

  it('adds a credential', async () => {
    show()
    expect(await screen.findByRole('dialog', { name: MODELS_COPY.addTitle })).toBeInTheDocument()
    expect(screen.getByText('new form')).toBeInTheDocument()
  })

  it('edits a credential', async () => {
    show(true, makeCredential({ name: 'Work' }))
    expect(await screen.findByRole('dialog', { name: MODELS_COPY.editTitle })).toBeInTheDocument()
    expect(screen.getByText('Work')).toBeInTheDocument()
  })

  it('creates the credential when the form is submitted, and closes', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({}))
    const { onClose } = show()
    await screen.findByRole('dialog')
    await save()
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(post).toHaveBeenCalledWith('/llm-credentials', { body: input })
  })

  it('replaces the credential being edited', async () => {
    const put = spyApi('PUT').mockReturnValue(apiOk({}))
    const { onClose } = show(true, makeCredential({ id: 'c5' }))
    await screen.findByRole('dialog')
    await save()
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(put).toHaveBeenCalledWith('/llm-credentials/{credential_id}', { params: { path: { credential_id: 'c5' } }, body: input })
  })

  it('puts a server error under its field, and keeps the dialog open', async () => {
    spyApi('POST').mockReturnValue(apiFailed(409, 'credential_name_taken'))
    const { onClose } = show()
    await screen.findByRole('dialog')
    await save()
    await waitFor(() => expect(setError).toHaveBeenCalledWith('name', PROBLEM_MESSAGES.credential_name_taken))
    expect(screen.queryByText(MODELS_COPY.saveFailed)).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('shows any other failure above the form, including one from outside the API', async () => {
    const post = spyApi('POST').mockReturnValue(apiFailed(500))
    show()
    await screen.findByRole('dialog')
    await save()
    expect(await screen.findByText(MODELS_COPY.saveFailed)).toBeInTheDocument()
    expect(setError).not.toHaveBeenCalled()
    post.mockRejectedValue(new Error('offline'))
    await save()
    await waitFor(() => expect(post).toHaveBeenCalledTimes(2))
    expect(await screen.findByText(MODELS_COPY.saveFailed)).toBeInTheDocument()
  })

  it('clears the failure and closes on Cancel, and on Escape', async () => {
    spyApi('POST').mockReturnValue(apiFailed(500))
    const { onClose } = show()
    await screen.findByRole('dialog')
    await save()
    await screen.findByText(MODELS_COPY.saveFailed)
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.cancel }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(MODELS_COPY.saveFailed)).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
