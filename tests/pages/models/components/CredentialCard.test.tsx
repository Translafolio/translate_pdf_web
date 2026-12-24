import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import CredentialCard from '@/pages/models/components/CredentialCard'
import { MODELS_COPY } from '@/pages/models/constants/modelsCopy'
import { makeCredential } from '@support/factories'

const show = (changes = {}) => {
  const handlers = { onEdit: vi.fn(), onDelete: vi.fn() }
  const credential = makeCredential(changes)
  render(<CredentialCard credential={credential} {...handlers} />)
  return { ...handlers, credential }
}

describe('CredentialCard', () => {
  it('shows the name, the provider with its own endpoint, and the end of the key', () => {
    show()
    expect(screen.getByText('Work OpenAI')).toBeInTheDocument()
    expect(screen.getByText(`OpenAI or compatible · ${MODELS_COPY.providerEndpoint}`)).toBeInTheDocument()
    expect(screen.getByText(MODELS_COPY.keyEnding('abcd'))).toBeInTheDocument()
    expect(screen.queryByText(MODELS_COPY.tlsOff)).not.toBeInTheDocument()
  })

  it('shows a custom endpoint, no key, and that TLS is not verified', () => {
    show({ provider: 'ollama', name: 'Local', base_url: 'https://ollama.local', verify_tls: false, api_key_last_four: null })
    expect(screen.getByText('Ollama · https://ollama.local')).toBeInTheDocument()
    expect(screen.getByText(MODELS_COPY.noKey)).toBeInTheDocument()
    expect(screen.getByText(MODELS_COPY.tlsOff)).toBeInTheDocument()
  })

  it('edits the credential from its menu', async () => {
    const { onEdit, onDelete, credential } = show()
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.actionsFor('Work OpenAI') }))
    await userEvent.click(await screen.findByRole('menuitem', { name: MODELS_COPY.edit }))
    expect(onEdit).toHaveBeenCalledWith(credential)
    expect(onDelete).not.toHaveBeenCalled()
  })

  it('deletes the credential from its menu', async () => {
    const { onEdit, onDelete, credential } = show()
    await userEvent.click(screen.getByRole('button', { name: MODELS_COPY.actionsFor('Work OpenAI') }))
    await userEvent.click(await screen.findByRole('menuitem', { name: MODELS_COPY.delete }))
    expect(onDelete).toHaveBeenCalledWith(credential)
    expect(onEdit).not.toHaveBeenCalled()
  })
})
