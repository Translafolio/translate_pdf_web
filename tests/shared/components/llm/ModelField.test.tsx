import userEvent from '@testing-library/user-event'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { makeCredential } from '@support/factories'
import { MODEL_LABELS } from '@/shared/constants/modelLabels'
import type { KnownLlmModel } from '@/shared/models/api'
import ModelField from '@/shared/components/llm/ModelField'

describe('ModelField', () => {
  const model = (changes: Partial<KnownLlmModel>) => ({ id: 'gpt-5', supports_vision: true, context_window_tokens: 128_000, max_output_tokens: 16_000, ...changes }) as KnownLlmModel
  const field = (props: Partial<React.ComponentProps<typeof ModelField>> = {}) => {
    const { wrapper: Wrapper } = createQueryWrapper()
    return render(
      <Wrapper>
        <ModelField label="Model" credential={makeCredential()} value="" onChange={vi.fn()} {...props} />
      </Wrapper>,
    )
  }
  const hint = () => screen.getByRole('combobox', { name: 'Model' }).getAttribute('aria-describedby')

  it('distinguishes loading, empty and unavailable Ollama servers', async () => {
    const post = spyApi('POST').mockReturnValue(apiOk({ connected: true, models: [] }))
    const credential = makeCredential({ provider: 'ollama' })
    const { unmount } = field({ credential })
    expect(screen.getByText(MODEL_LABELS.modelsLoading)).toBeInTheDocument()
    expect(await screen.findByText(MODEL_LABELS.modelsEmpty)).toBeInTheDocument()
    unmount()
    post.mockReturnValue(apiOk({ connected: false, models: [] }))
    field({ credential, value: 'custom:latest' })
    expect(await screen.findByText(MODEL_LABELS.modelsFailed)).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toBeEnabled()
  })

  it('offers the custom endpoint’s models and accepts an unlisted ID', async () => {
    const get = spyApi('GET')
    const post = spyApi('POST').mockReturnValue(apiOk({ connected: true, models: ['vendor/a', 'vendor/b'] }))
    const credential = makeCredential({ base_url: 'https://gateway.example.com/v1' })
    const onChange = vi.fn()
    field({ credential, value: 'unlisted', onChange })
    const input = screen.getByRole('combobox')
    await userEvent.click(input)
    await userEvent.click(await screen.findByRole('option', { name: 'vendor/b' }))
    expect(onChange).toHaveBeenCalledWith('vendor/b')
    await userEvent.type(input, 'x')
    expect(onChange).toHaveBeenCalledWith('unlistedx')
    expect(post.mock.calls[0][1].body).toMatchObject({ base_url: credential.base_url, api_key: null })
    expect(get).not.toHaveBeenCalled()
  })

  it('refreshes a fresh list immediately without changing the typed ID', async () => {
    let finish!: (value: unknown) => void
    const pending = new Promise((resolve) => { finish = resolve })
    const post = spyApi('POST').mockReturnValueOnce(apiOk({ connected: true, models: ['old'] }))
      .mockReturnValueOnce(pending)
    const onChange = vi.fn()
    field({ credential: makeCredential({ base_url: 'https://gateway.example.com/v1' }), value: 'manual', onChange })
    const refresh = screen.getByRole('button', { name: MODEL_LABELS.refreshModels })
    await waitFor(() => expect(refresh).toBeEnabled())
    await userEvent.click(refresh)
    await waitFor(() => expect(refresh).toBeDisabled())
    expect(post).toHaveBeenCalledTimes(2)
    expect(screen.getByText(MODEL_LABELS.modelsLoading)).toBeInTheDocument()
    finish(apiOk({ connected: true, models: ['new'] }))
    await waitFor(() => expect(refresh).toBeEnabled())
    const input = screen.getByRole('combobox')
    await userEvent.click(input)
    expect(await screen.findByRole('option', { name: 'new' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'old' })).not.toBeInTheDocument()
    expect(input).toHaveValue('manual')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('asks for a credential before it has a provider', () => {
    spyApi('GET').mockReturnValue(apiOk([]))
    field({ credential: null })
    expect(screen.getByText(MODEL_LABELS.chooseCredential)).toBeInTheDocument()
  })

  it('has no hint for an empty name or a provider without known models', async () => {
    const get = spyApi('GET').mockReturnValue(apiOk([]))
    field({ value: 'gpt-5' })
    await waitFor(() => expect(get).toHaveBeenCalled())
    expect(hint()).toBeNull()
    expect(screen.queryByRole('button', { name: MODEL_LABELS.refreshModels })).not.toBeInTheDocument()
  })

  it('describes the model that was typed, also with its provider prefix', async () => {
    spyApi('GET').mockReturnValue(apiOk([model({}), model({ id: 'text-only', supports_vision: false, context_window_tokens: null, max_output_tokens: null })]))
    const { rerender } = field({ value: 'gpt-5' })
    await waitFor(() => expect(screen.getByText(/Reads images/)).toBeInTheDocument())
    expect(screen.getByText(/128K context/)).toBeInTheDocument()
    expect(screen.getByText(/16K output/)).toBeInTheDocument()
    const { wrapper: Wrapper } = createQueryWrapper()
    rerender(
      <Wrapper>
        <ModelField label="Model" credential={makeCredential()} value="openai/text-only" onChange={vi.fn()} />
      </Wrapper>,
    )
    await waitFor(() => expect(screen.getByText(MODEL_LABELS.textOnly)).toBeInTheDocument())
  })

  it('warns about a name that is not known, and about a text-only model where images are read', async () => {
    spyApi('GET').mockReturnValue(apiOk([model({ id: 'text-only', supports_vision: false })]))
    field({ value: 'mystery', error: 'Bad', name: 'model' })
    await waitFor(() => expect(screen.getByText(MODEL_LABELS.unknown)).toBeInTheDocument())
    expect(screen.getByText('Bad')).toBeInTheDocument()
    field({ value: 'text-only', needsVision: true, onBlur: vi.fn() })
    await waitFor(() => expect(screen.getByText(MODEL_LABELS.needsVision)).toBeInTheDocument())
  })
})
