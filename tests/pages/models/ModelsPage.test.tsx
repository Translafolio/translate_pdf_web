import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import ModelsPage from '@/pages/models/ModelsPage'
import { makeCredential } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

type Credentials = { data?: unknown[] }
vi.mock('@/pages/models/components/CredentialsSection', () => ({
  default: ({ credentials }: { credentials: Credentials }) => <p>{`credentials section: ${credentials.data?.length ?? 'loading'}`}</p>,
}))
vi.mock('@/pages/models/components/RoutingSection', () => ({
  default: ({ credentials }: { credentials: Credentials }) => <p>{`routing section: ${credentials.data?.length ?? 'loading'}`}</p>,
}))

describe('ModelsPage', () => {
  it('has a title, and gives both sections the same credentials', async () => {
    mockGet({ '/llm-credentials': [makeCredential(), makeCredential({ id: 'c2', name: 'Other' })] })
    await renderPage(<ModelsPage />, { path: '/models' })
    expect(screen.getByRole('heading', { level: 1, name: MODELS_COPY.title })).toBeInTheDocument()
    expect(screen.getByText(MODELS_COPY.description)).toBeInTheDocument()
    expect(await screen.findByText('credentials section: 2')).toBeInTheDocument()
    expect(screen.getByText('routing section: 2')).toBeInTheDocument()
  })
})
