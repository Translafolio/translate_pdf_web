import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import RoutingSection, { type RoutingSectionProps } from '@/pages/models/components/RoutingSection'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import { ApiError } from '@/shared/utils/api/ApiError'
import { makeCredential, makeLlmSettings } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'

const seen = vi.hoisted(() => ({ form: undefined as unknown }))
vi.mock('@/pages/models/components/ModelRoutingForm', () => ({
  default: (props: object) => {
    seen.form = props
    return <p>routing form</p>
  },
}))

const work = makeCredential()
const query = (changes: object) => ({ isPending: false, isError: false, data: [work], ...changes }) as unknown as RoutingSectionProps['credentials']
const show = (routes: Parameters<typeof mockGet>[0], credentials = query({})) => {
  mockGet(routes)
  return renderWithRouter(<RoutingSection credentials={credentials} />)
}

describe('RoutingSection', () => {
  it('shows the form with the saved settings and the credentials', async () => {
    const settings = makeLlmSettings()
    await show({ '/llm-settings': settings })
    expect(await screen.findByText('routing form')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: MODELS_COPY.routing })).toBeInTheDocument()
    expect(seen.form).toEqual({ settings, credentials: [work] })
    expect(screen.queryByText(MODELS_COPY.routingNone)).not.toBeInTheDocument()
  })

  it('calls out that no model settings are saved yet, with the form to choose them', async () => {
    await show({ '/llm-settings': new Failure(404, 'not_found') })
    expect(await screen.findByText(MODELS_COPY.routingNoneText)).toBeInTheDocument()
    expect(seen.form).toMatchObject({ settings: null })
  })

  it('shows a placeholder while the settings or the credentials load', async () => {
    const { unmount } = await show({ '/llm-settings': () => new Promise(() => undefined) })
    expect(screen.queryByText('routing form')).not.toBeInTheDocument()
    unmount()
    await show({ '/llm-settings': makeLlmSettings() }, query({ isPending: true, data: undefined }))
    expect(screen.queryByText('routing form')).not.toBeInTheDocument()
  })

  it('says it could not load the settings, and retries', async () => {
    const get = mockGet({ '/llm-settings': new Failure(500) })
    await renderWithRouter(<RoutingSection credentials={query({})} />)
    expect(await screen.findByText(MODELS_COPY.routingFailed)).toBeInTheDocument()
    mockGet({ '/llm-settings': makeLlmSettings() })
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.retry }))
    expect(await screen.findByText('routing form')).toBeInTheDocument()
    expect(get).toHaveBeenCalled()
  })

  it('shows nothing of its own when the credentials failed: their section says so', async () => {
    await show({ '/llm-settings': makeLlmSettings() }, query({ isError: true, error: new ApiError(500, null, null), data: undefined }))
    await screen.findByRole('heading', { name: MODELS_COPY.routing })
    await vi.waitFor(() => expect(screen.queryByText('routing form')).not.toBeInTheDocument())
    expect(screen.queryByText(MODELS_COPY.routingFailed)).not.toBeInTheDocument()
    expect(screen.queryByText(MODELS_COPY.routingNeedsCredential)).not.toBeInTheDocument()
  })

  it('asks for a credential first when there is none', async () => {
    await show({ '/llm-settings': makeLlmSettings() }, query({ data: [] }))
    expect(await screen.findByText(MODELS_COPY.routingNeedsCredential)).toBeInTheDocument()
    expect(screen.queryByText('routing form')).not.toBeInTheDocument()
  })
})
