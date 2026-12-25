import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CredentialsSection, { type CredentialsSectionProps } from '@/pages/models/components/CredentialsSection'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import { ApiError } from '@/shared/utils/api/ApiError'
import { makeCredential } from '@support/factories'

const seen = vi.hoisted(() => ({ edit: undefined as any, remove: undefined as any }))
vi.mock('@/pages/models/components/CredentialDialog', () => ({
  default: (props: object) => {
    seen.edit = props
    return null
  },
}))
vi.mock('@/pages/models/components/DeleteCredentialDialog', () => ({
  default: (props: object) => {
    seen.remove = props
    return null
  },
}))

const work = makeCredential()
const local = makeCredential({ id: 'c2', name: 'Local Ollama', provider: 'ollama' })
const refetch = vi.fn()
const show = (query: object) => render(<CredentialsSection credentials={{ refetch, ...query } as unknown as CredentialsSectionProps['credentials']} />)
const loaded = (data = [work, local]) => show({ isPending: false, isError: false, data })

beforeEach(() => {
  vi.clearAllMocks()
  seen.edit = undefined
  seen.remove = undefined
})

describe('CredentialsSection', () => {
  it('lists a card for each credential', () => {
    loaded()
    expect(screen.getByRole('heading', { name: MODELS_COPY.credentials })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Local Ollama')).toBeInTheDocument()
  })

  it('shows placeholders while loading, without an add button', () => {
    const { container } = show({ isPending: true, isError: false })
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(screen.queryByRole('button', { name: MODELS_COPY.addCredential })).not.toBeInTheDocument()
  })

  it('says it could not load them, and retries', async () => {
    show({ isPending: false, isError: true, error: new ApiError(500, null, null) })
    expect(screen.getByText(MODELS_COPY.credentialsFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.retry }))
    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('invites a first credential', async () => {
    loaded([])
    expect(screen.getByText(MODELS_COPY.credentialsEmpty)).toBeInTheDocument()
    expect(seen.edit.open).toBe(false)
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.addCredential }))
    expect(seen.edit).toMatchObject({ open: true, credential: null })
  })

  it('adds a credential from the header', async () => {
    loaded()
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.addCredential }))
    expect(seen.edit).toMatchObject({ open: true, credential: null })
    seen.edit.onClose()
    await vi.waitFor(() => expect(seen.edit.open).toBe(false))
  })

  it('edits a credential from its card', async () => {
    loaded()
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.actionsFor('Local Ollama') }))
    await userEvent.click(await screen.findByRole('menuitem', { name: MODELS_COPY.edit }))
    expect(seen.edit).toMatchObject({ open: true, credential: local })
  })

  it('confirms deleting a credential from its card, and closes the confirmation', async () => {
    loaded()
    expect(seen.remove.credential).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.actionsFor('Work OpenAI') }))
    await userEvent.click(await screen.findByRole('menuitem', { name: MODELS_COPY.delete }))
    expect(seen.remove.credential).toBe(work)
    seen.remove.onClose()
    await vi.waitFor(() => expect(seen.remove.credential).toBeNull())
  })
})
