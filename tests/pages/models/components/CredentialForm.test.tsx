import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import CredentialForm from '@/pages/models/components/CredentialForm'
import { CREDENTIAL_ERRORS, MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import type { LlmCredential } from '@/shared/models/api'
import { makeCredential } from '@support/factories'

const show = (credential: LlmCredential | null = null) => {
  const onSubmit = vi.fn()
  render(
    <>
      <CredentialForm id="credential-form" credential={credential} onSubmit={onSubmit} />
      <button type="submit" form="credential-form">
        Submit
      </button>
    </>,
  )
  return onSubmit
}
const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text)
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Submit' }))

describe('CredentialForm', () => {
  it('submits what was typed as the request body', async () => {
    const onSubmit = show()
    await type(MODELS_COPY.name, 'Home')
    await type(MODELS_COPY.apiKey, 'sk-secret')
    await submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: 'Home', provider: 'openai', base_url: null, verify_tls: true, api_key: 'sk-secret' })
  })

  it('asks for a name and a key, and does not submit without them', async () => {
    const onSubmit = show()
    await submit()
    expect(await screen.findByText(CREDENTIAL_ERRORS.nameRequired)).toBeInTheDocument()
    expect(screen.getByText(CREDENTIAL_ERRORS.keyRequired)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('checks the address and the key', async () => {
    show()
    await type(MODELS_COPY.name, 'Home')
    await type(MODELS_COPY.baseUrl, 'ftp://x')
    await type(MODELS_COPY.apiKey, 'has space')
    await submit()
    expect(await screen.findByText(CREDENTIAL_ERRORS.urlFormat)).toBeInTheDocument()
    expect(screen.getByText(CREDENTIAL_ERRORS.keyFormat)).toBeInTheDocument()
  })

  it('lets Ollama go without a key, but not without an address', async () => {
    const onSubmit = show()
    expect(screen.getByText(MODELS_COPY.apiKeyHint)).toBeInTheDocument()
    await userEvent.click(screen.getByLabelText(MODELS_COPY.provider))
    await userEvent.click(await screen.findByRole('option', { name: 'Ollama' }))
    expect(screen.getByText(MODELS_COPY.apiKeyOptionalHint)).toBeInTheDocument()
    expect(screen.getByText(MODELS_COPY.baseUrlOllamaHint)).toBeInTheDocument()
    await type(MODELS_COPY.name, 'Mine')
    await submit()
    expect(await screen.findByText(CREDENTIAL_ERRORS.urlRequired)).toBeInTheDocument()
    await type(MODELS_COPY.baseUrl, 'https://ollama.example.com')
    await submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ provider: 'ollama', base_url: 'https://ollama.example.com', api_key: null })
  })

  it('only turns TLS verification off with an address, and warns about it', async () => {
    const onSubmit = show()
    const verify = screen.getByRole('switch', { name: MODELS_COPY.verifyTls })
    expect(verify).toBeDisabled()
    expect(screen.getByText(MODELS_COPY.verifyTlsNeedsUrl)).toBeInTheDocument()
    await type(MODELS_COPY.name, 'Proxy')
    await type(MODELS_COPY.baseUrl, 'https://proxy.example.com')
    await type(MODELS_COPY.apiKey, 'sk-1')
    expect(screen.getByText(MODELS_COPY.verifyTlsHint)).toBeInTheDocument()
    expect(screen.queryByText(MODELS_COPY.tlsWarningTitle)).not.toBeInTheDocument()
    await userEvent.click(verify)
    expect(await screen.findByText(MODELS_COPY.tlsWarningTitle)).toBeInTheDocument()
    await submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ verify_tls: false })
  })

  it('starts from the credential being edited, and keeps its key when the field is empty', async () => {
    const onSubmit = show(makeCredential({ name: 'Local', provider: 'ollama', base_url: 'https://ollama.local', verify_tls: false }))
    expect(screen.getByLabelText(MODELS_COPY.name)).toHaveValue('Local')
    expect(screen.getByLabelText(MODELS_COPY.baseUrl)).toHaveValue('https://ollama.local')
    expect(screen.getByText(MODELS_COPY.apiKeyKeepHint)).toBeInTheDocument()
    expect(screen.getByText(MODELS_COPY.tlsWarningTitle)).toBeInTheDocument()
    await type(MODELS_COPY.name, ' 2')
    await submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: 'Local 2', provider: 'ollama', base_url: 'https://ollama.local', verify_tls: false, api_key: null })
  })

  it('lets the dialog put a server error under a field', async () => {
    const onSubmit = show()
    await type(MODELS_COPY.name, 'Home')
    await type(MODELS_COPY.apiKey, 'sk-secret')
    await submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    onSubmit.mock.calls[0][1].setError('name', 'Taken.')
    expect(await screen.findByText('Taken.')).toBeInTheDocument()
  })
})
