import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { MODEL_LABELS } from '@/shared/constants/modelLabels'
import type { KnownLlmModel } from '@/shared/models/api'
import ModelField from '@/shared/components/llm/ModelField'

describe('ModelField', () => {
  const model = (changes: Partial<KnownLlmModel>) => ({ id: 'gpt-5', supports_vision: true, context_window_tokens: 128_000, max_output_tokens: 16_000, ...changes }) as KnownLlmModel
  const field = (props: Partial<React.ComponentProps<typeof ModelField>> = {}) => {
    const { wrapper: Wrapper } = createQueryWrapper()
    return render(
      <Wrapper>
        <ModelField label="Model" provider="openai" value="" onChange={vi.fn()} {...props} />
      </Wrapper>,
    )
  }
  const hint = () => screen.getByRole('combobox', { name: 'Model' }).getAttribute('aria-describedby')

  it('asks for a credential before it has a provider', () => {
    spyApi('GET').mockReturnValue(apiOk([]))
    field({ provider: null })
    expect(screen.getByText(MODEL_LABELS.chooseCredential)).toBeInTheDocument()
  })

  it('has no hint for an empty name or a provider without known models', async () => {
    const get = spyApi('GET').mockReturnValue(apiOk([]))
    field({ value: 'gpt-5' })
    await waitFor(() => expect(get).toHaveBeenCalled())
    expect(hint()).toBeNull()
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
        <ModelField label="Model" provider="openai" value="openai/text-only" onChange={vi.fn()} />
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
