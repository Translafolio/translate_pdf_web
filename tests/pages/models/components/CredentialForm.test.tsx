import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import CredentialForm from '@/pages/models/components/CredentialForm'
import { CREDENTIAL_ERRORS, MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import type { LlmCredential } from '@/shared/models/api'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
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
    { wrapper: createQueryWrapper().wrapper },
  )
  return onSubmit
}
const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text)
const editUrl = () => userEvent.click(screen.getByRole('button', { name: MODELS_COPY.edit }))
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Submit' }))

describe('CredentialForm', () => {
  it('checks a draft without saving or requiring a name and clears stale results', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({ connected: true, models: [] }))
    const onSubmit = show()
    const test = screen.getByRole('button', { name: MODELS_COPY.testConnection })
    await userEvent.click(test)
    expect(await screen.findByText(CREDENTIAL_ERRORS.keyRequired)).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
    await type(MODELS_COPY.apiKey, '  key  ')
    await userEvent.click(test)
    expect(await screen.findByText(MODELS_COPY.connected)).toBeInTheDocument()
    expect(post.mock.calls[0][1].body).toMatchObject({ api_key: 'key', base_url: null })
    await type(MODELS_COPY.apiKey, 'x')
    expect(screen.queryByText(MODELS_COPY.connected)).not.toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('tests and saves a Custom endpoint with the OpenAI-compatible protocol', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({ connected: true, models: ['vendor/a'] }))
    const onSubmit = show()
    await userEvent.click(screen.getByLabelText(MODELS_COPY.provider))
    await userEvent.click(await screen.findByRole('option', { name: 'Custom' }))
    expect(screen.getByText(MODELS_COPY.baseUrlCustomHint)).toBeInTheDocument()
    await type(MODELS_COPY.name, 'Gateway')
    await submit()
    expect(await screen.findByText(CREDENTIAL_ERRORS.urlRequired)).toBeInTheDocument()
    expect(screen.getByText(CREDENTIAL_ERRORS.keyRequired)).toBeInTheDocument()
    await type(MODELS_COPY.baseUrl, 'https://gateway.example.com/v1')
    await type(MODELS_COPY.apiKey, 'key')
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.testConnection }))
    expect(await screen.findByText(MODELS_COPY.connected)).toBeInTheDocument()
    const endpoint = { provider: 'openai', base_url: 'https://gateway.example.com/v1', api_key: 'key' }
    expect(post.mock.calls[0][1].body).toMatchObject(endpoint)
    await submit()
    await waitFor(() => expect(onSubmit.mock.calls[0][0]).toMatchObject(endpoint))
    expect(onSubmit.mock.calls[0][2]).toEqual(['vendor/a'])
    await userEvent.click(screen.getByLabelText(MODELS_COPY.provider))
    await userEvent.click(await screen.findByRole('option', { name: 'OpenAI' }))
    expect(screen.getByLabelText(MODELS_COPY.baseUrl)).toHaveValue('')
    expect(screen.getByLabelText(MODELS_COPY.apiKey)).toHaveValue('')
  })

  it('checks local Ollama without a key and prevents double submission', async () => {
    let complete!: (result: unknown) => void
    const pending = new Promise((resolve) => { complete = resolve })
    const post = spyApi('POST').mockReturnValue(pending)
    const onSubmit = show()
    await userEvent.click(screen.getByLabelText(MODELS_COPY.provider))
    await userEvent.click(await screen.findByRole('option', { name: 'Ollama' }))
    await type(MODELS_COPY.baseUrl, 'http://localhost:11434')
    await userEvent.click(screen.getByRole('switch', { name: MODELS_COPY.verifyTls }))
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.testConnection }))
    expect(await screen.findByRole('button', { name: MODELS_COPY.testing })).toBeDisabled()
    expect(post.mock.calls[0][1].body).toMatchObject({
      provider: 'ollama', base_url: 'http://localhost:11434', verify_tls: false, api_key: null,
    })
    complete(apiOk({ connected: true, models: ['llama:7b'] }))
    expect(await screen.findByText(MODELS_COPY.connected)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('1 model found.')).toBeInTheDocument()
    await type(MODELS_COPY.name, 'Local')
    await submit()
    await waitFor(() => expect(onSubmit.mock.calls[0][2]).toEqual(['llama:7b']))
  })

  it('reports provider and API failures when checking an existing credential', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({ connected: false, models: [] }))
    show(makeCredential({ id: 'existing' }))
    const test = screen.getByRole('button', { name: MODELS_COPY.testConnection })
    await userEvent.click(test)
    expect(await screen.findByText(MODELS_COPY.connectionHelp)).toBeInTheDocument()
    expect(post.mock.calls[0][1].params.query.credential_id).toBe('existing')
    post.mockReturnValue(apiFailed(422, 'endpoint_not_allowed'))
    await userEvent.click(test)
    await waitFor(() => expect(screen.queryByText(MODELS_COPY.connectionHelp)).not.toBeInTheDocument())
    expect(await screen.findByText(MODELS_COPY.connectionFailed)).toBeInTheDocument()
  })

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

  it('shows the endpoint hint on focus and keeps the address locked until Edit', async () => {
    show()
    const address = screen.getByLabelText(MODELS_COPY.baseUrl)
    expect(address).toHaveAttribute('readonly')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    await userEvent.click(address)
    expect(screen.getByRole('tooltip')).toHaveTextContent(MODELS_COPY.baseUrlHint)
    expect(address).toHaveAccessibleDescription(MODELS_COPY.baseUrlHint)
    await userEvent.tab()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    await editUrl()
    expect(address).toHaveFocus()
    expect(address).not.toHaveAttribute('readonly')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('checks the address and the key', async () => {
    show()
    await type(MODELS_COPY.name, 'Home')
    await editUrl()
    await type(MODELS_COPY.baseUrl, 'ftp://x')
    await type(MODELS_COPY.apiKey, 'has space')
    await submit()
    expect(await screen.findByText(CREDENTIAL_ERRORS.urlFormat)).toBeInTheDocument()
    expect(screen.getByText(CREDENTIAL_ERRORS.keyFormat)).toBeInTheDocument()
  })

  it('lets Ollama go without a key, but not without an address', async () => {
    const onSubmit = show()
    const address = screen.getByLabelText(MODELS_COPY.baseUrl)
    expect(address).toHaveAttribute('placeholder', 'https://api.openai.com/v1')
    expect(screen.getByText(MODELS_COPY.apiKeyHint)).toBeInTheDocument()
    await userEvent.click(screen.getByLabelText(MODELS_COPY.provider))
    await userEvent.click(await screen.findByRole('option', { name: 'Ollama' }))
    expect(address).toHaveAttribute('placeholder', 'http://localhost:11434')
    expect(address).toHaveValue('')
    expect(address).not.toHaveAttribute('readonly')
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
    await editUrl()
    await type(MODELS_COPY.baseUrl, 'http://proxy.example.com')
    await type(MODELS_COPY.apiKey, 'sk-1')
    expect(screen.getByText(MODELS_COPY.verifyTlsHint)).toBeInTheDocument()
    expect(screen.queryByText(MODELS_COPY.tlsWarningTitle)).not.toBeInTheDocument()
    expect(await screen.findByText(CREDENTIAL_ERRORS.httpRequiresOptOut)).toBeInTheDocument()
    await userEvent.click(verify)
    await waitFor(() => expect(screen.queryByText(CREDENTIAL_ERRORS.httpRequiresOptOut)).not.toBeInTheDocument())
    expect(await screen.findByText(MODELS_COPY.tlsWarningTitle)).toBeInTheDocument()
    await submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ base_url: 'http://proxy.example.com', verify_tls: false })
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
