import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import RoutingRow, { type RoutingRowProps } from '@/pages/models/components/RoutingRow'
import { MODELS_COPY, STEP_COPY } from '@/pages/models/constants/modelsCopy'
import { routingFormDefaults, type RoutingFormValues, type RoutingStep } from '@/pages/models/models/routingForm'
import { MODEL_LABELS } from '@/shared/constants/modelLabels'
import type { KnownLlmModel } from '@/shared/models/api'
import { makeCredential, makeLlmSettings } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { useForm } from 'react-hook-form'

const known = [
  { id: 'gpt-4o', supports_vision: true, context_window_tokens: 128_000, max_output_tokens: 16_000 },
  { id: 'text-only', supports_vision: false, context_window_tokens: null, max_output_tokens: null },
] as KnownLlmModel[]
const options = [
  { value: 'c1', label: 'Work OpenAI · OpenAI or compatible' },
  { value: 'c2', label: 'Local Ollama · Ollama' },
]

type HarnessProps = { step: RoutingStep; values?: RoutingFormValues; needsVision?: boolean; errors?: RoutingRowProps['errors'] }
const Harness = ({ step, values = routingFormDefaults(makeLlmSettings(), 'c1'), needsVision = false, errors }: HarnessProps) => {
  const form = useForm<RoutingFormValues>({ defaultValues: values })
  return (
    <RoutingRow
      step={step}
      control={form.control}
      register={form.register}
      errors={errors ?? form.formState.errors}
      credentialOptions={options}
      credentialOf={(id) => options.some((option) => option.value === id)
        ? makeCredential({ id, provider: id === 'c2' ? 'ollama' : 'openai' })
        : null}
      needsVision={needsVision}
    />
  )
}
const show = (props: HarnessProps) => {
  mockGet({ '/llm-models': known })
  return render(<Harness {...props} />, { wrapper: createQueryWrapper().wrapper })
}
const row = (label: string) => within(screen.getByRole('group', { name: label }))

describe('RoutingRow', () => {
  it('shows the step with its hint, credential and model', () => {
    show({ step: 'default' })
    expect(row(STEP_COPY.default.label).getByText(STEP_COPY.default.hint)).toBeInTheDocument()
    expect(row('Default').getByRole('combobox', { name: MODELS_COPY.credential })).toHaveTextContent('Work OpenAI · OpenAI or compatible')
    expect(row('Default').getByLabelText(MODELS_COPY.model)).toHaveValue('gpt-4o')
  })

  it('has no switch to use the default on the default row', () => {
    show({ step: 'default' })
    expect(screen.queryByRole('switch', { name: MODELS_COPY.useDefault })).not.toBeInTheDocument()
  })

  it('folds away the fields of a step that uses the default', () => {
    show({ step: 'translation' })
    expect(row('Translation').getByRole('switch', { name: MODELS_COPY.useDefault })).toBeChecked()
    expect(screen.queryByLabelText(MODELS_COPY.model)).not.toBeInTheDocument()
  })

  it('shows the fields of a step once it stops using the default', async () => {
    spyApi('POST').mockReturnValue(apiOk({ connected: true, models: ['llama3:8b'] }))
    show({ step: 'translation' })
    await userEvent.click(row('Translation').getByRole('switch', { name: MODELS_COPY.useDefault }))
    expect(row('Translation').getByText(MODELS_COPY.credentialPlaceholder)).toBeInTheDocument()
    expect(row('Translation').getByText(MODEL_LABELS.chooseCredential)).toBeInTheDocument()
    await userEvent.click(row('Translation').getByRole('combobox', { name: MODELS_COPY.credential }))
    await userEvent.click(await screen.findByRole('option', { name: 'Local Ollama · Ollama' }))
    expect(row('Translation').getByRole('combobox', { name: MODELS_COPY.credential })).toHaveTextContent('Local Ollama')
    expect(row('Translation').queryByText(MODEL_LABELS.chooseCredential)).not.toBeInTheDocument()
    const model = row('Translation').getByLabelText(MODELS_COPY.model)
    await userEvent.click(model)
    await userEvent.click(await screen.findByRole('option', { name: 'llama3:8b' }))
    expect(model).toHaveValue('llama3:8b')
  })

  it('keeps the token limits in a fold, and takes numbers', async () => {
    show({ step: 'ocr' })
    const details = row('OCR').getByText(MODELS_COPY.limits).closest('details') as HTMLElement
    expect(details).not.toHaveAttribute('open')
    await userEvent.click(row('OCR').getByText(MODELS_COPY.limits))
    await userEvent.type(row('OCR').getByLabelText(MODELS_COPY.contextWindow), '8000')
    await userEvent.type(row('OCR').getByLabelText(MODELS_COPY.maxOutput), '1000')
    expect(row('OCR').getByLabelText(MODELS_COPY.contextWindow)).toHaveValue('8000')
    expect(row('OCR').getByLabelText(MODELS_COPY.maxOutput)).toHaveValue('1000')
  })

  it('opens the limits when either is wrong, and shows what is wrong', () => {
    const errors = { default: { contextWindow: { type: 'custom', message: 'Bad window.' } } } as unknown as RoutingRowProps['errors']
    show({ step: 'default', errors })
    expect(row('Default').getByText(MODELS_COPY.limits).closest('details')).toHaveAttribute('open')
    expect(row('Default').getByText('Bad window.')).toBeInTheDocument()
    const outputOnly = { default: { maxOutput: { type: 'custom', message: 'Bad output.' } } } as unknown as RoutingRowProps['errors']
    show({ step: 'default', errors: outputOnly })
    expect(screen.getAllByText('Bad output.')).toHaveLength(1)
  })

  it('shows what is wrong with the credential and the model', () => {
    const errors = { default: { credentialId: { type: 'custom', message: 'Pick one.' }, model: { type: 'custom', message: 'Name it.' } } } as unknown as RoutingRowProps['errors']
    show({ step: 'default', errors })
    expect(screen.getByText('Pick one.')).toBeInTheDocument()
    expect(screen.getByText('Name it.')).toBeInTheDocument()
  })

  it('warns when a text-only model is chosen for a step that reads images', async () => {
    show({ step: 'ocr', needsVision: true })
    expect(await row('OCR').findByText(MODEL_LABELS.needsVision)).toBeInTheDocument()
  })

  it('does not know the provider of a credential that is gone', () => {
    const values = routingFormDefaults(makeLlmSettings(), 'c1')
    show({ step: 'default', values: { ...values, default: { ...values.default, credentialId: 'gone' } } })
    expect(row('Default').getByText(MODEL_LABELS.chooseCredential)).toBeInTheDocument()
  })

  it('has no credential selected when none is chosen', () => {
    const values = routingFormDefaults(null, 'c1')
    show({ step: 'translation', values: { ...values, translation: { ...values.translation, useDefault: false } } })
    expect(row('Translation').getByText(MODELS_COPY.credentialPlaceholder)).toBeInTheDocument()
  })
})
