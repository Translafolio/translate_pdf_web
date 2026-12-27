import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RoutingRowProps } from '@/pages/models/components/RoutingRow'
import ModelRoutingForm from '@/pages/models/components/ModelRoutingForm'
import { MODELS_COPY, ROUTING_ERRORS } from '@/pages/models/constants/modelsCopy'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { makeCredential, makeLlmSettings, makeStepSettings } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

// A row with just a model field, which shows its error, its vision need and its provider.
vi.mock('@/pages/models/components/RoutingRow', () => ({
  default: ({ step, register, errors, credentialOf, needsVision, credentialOptions }: RoutingRowProps) => (
    <fieldset aria-label={step}>
      <input aria-label={`${step} model`} {...register(`${step}.model`)} />
      <span>{errors[step]?.model?.message}</span>
      <span>{`${step}: vision ${needsVision}, provider ${credentialOf('c1')?.provider}, unknown ${credentialOf('gone')}, ${credentialOptions.length} options`}</span>
    </fieldset>
  ),
}))

const work = makeCredential()
const local = makeCredential({ id: 'c2', name: 'Local Ollama', provider: 'ollama' })
const settings = makeLlmSettings()
const show = (saved = settings, credentials = [work, local]) => {
  const { wrapper } = createQueryWrapper()
  return render(<ModelRoutingForm settings={saved} credentials={credentials} />, { wrapper })
}
const save = () => userEvent.click(screen.getByRole('button', { name: MODELS_COPY.saveRouting }))
const model = (step: string) => screen.getByLabelText(`${step} model`)

beforeEach(() => vi.clearAllMocks())

describe('ModelRoutingForm', () => {
  it('has a row for each step, filled from the saved settings', () => {
    show()
    expect(['default', 'translation', 'ocr', 'layout', 'font_selection'].map((step) => model(step))).toHaveLength(5)
    expect(model('default')).toHaveValue('gpt-4o')
    expect(model('ocr')).toHaveValue('text-only')
    expect(model('translation')).toHaveValue('')
  })

  it('gives each row the credentials to choose from, and their providers', () => {
    show()
    expect(screen.getByText(/default: .*provider openai, unknown null, 2 options/)).toBeInTheDocument()
  })

  it('preselects the first credential when nothing is saved', async () => {
    const put = spyApi('PUT').mockImplementation((_path, init) => apiOk(init.body))
    render(<ModelRoutingForm settings={null} credentials={[local, work]} />, { wrapper: createQueryWrapper().wrapper })
    await userEvent.type(model('default'), 'llama')
    await save()
    await waitFor(() => expect(put).toHaveBeenCalled())
    expect(put.mock.calls[0][1].body).toMatchObject({ default: { credential_id: 'c2', model: 'llama' } })
  })

  it('needs vision for the OCR row, and for the default row only while OCR uses it', () => {
    show(makeLlmSettings({ ocr: null }))
    expect(screen.getByText(/^ocr: vision true/)).toBeInTheDocument()
    expect(screen.getByText(/^default: vision true/)).toBeInTheDocument()
    expect(screen.getByText(/^translation: vision false/)).toBeInTheDocument()
  })

  it('does not need vision for the default row when OCR has its own model', () => {
    show()
    expect(screen.getByText(/^default: vision false/)).toBeInTheDocument()
    expect(screen.getByText(/^ocr: vision true/)).toBeInTheDocument()
  })

  it('saves the models, and says so until the form changes again', async () => {
    const put = spyApi('PUT').mockImplementation((_path, init) => apiOk(init.body))
    show()
    expect(screen.queryByText(MODELS_COPY.saved)).not.toBeInTheDocument()
    await userEvent.clear(model('default'))
    await userEvent.type(model('default'), 'gpt-5')
    await save()
    expect(await screen.findByText(MODELS_COPY.saved)).toBeInTheDocument()
    expect(put).toHaveBeenCalledWith('/llm-settings', {
      body: makeLlmSettings({ default: makeStepSettings('c1', 'gpt-5') }),
    })
    await userEvent.type(model('default'), '-mini')
    await waitFor(() => expect(screen.queryByText(MODELS_COPY.saved)).not.toBeInTheDocument())
  })

  it('checks the settings before saving them', async () => {
    const put = spyApi('PUT')
    show()
    await userEvent.clear(model('default'))
    await save()
    expect(await screen.findByText(ROUTING_ERRORS.modelRequired)).toBeInTheDocument()
    expect(put).not.toHaveBeenCalled()
  })

  it('puts the API’s field errors under their fields', async () => {
    spyApi('PUT').mockReturnValue(apiFailed(422, 'validation_failed', { errors: [{ field: 'translation.model', message: 'Not allowed.' }] }))
    show()
    await save()
    expect(await screen.findByText('Not allowed.')).toBeInTheDocument()
    expect(screen.queryByText(MODELS_COPY.routingSaveFailed)).not.toBeInTheDocument()
  })

  it('says what went wrong above the form when no field can carry it', async () => {
    spyApi('PUT').mockReturnValue(apiFailed(409, 'credential_in_use'))
    show()
    await save()
    expect(await screen.findByText(MODELS_COPY.routingSaveFailed)).toBeInTheDocument()
    expect(screen.getByText(PROBLEM_MESSAGES.credential_in_use)).toBeInTheDocument()
  })

  it('shows a failure that is not from the API', async () => {
    spyApi('PUT').mockRejectedValue(new Error('offline'))
    show()
    await save()
    expect(await screen.findByText(MODELS_COPY.routingSaveFailed)).toBeInTheDocument()
  })
})
