import { describe, expect, it } from 'vitest'
import { CREDENTIAL_ERRORS } from '@/pages/models/constants/modelsCopy'
import {
  createCredentialFormSchema,
  credentialFormDefaults,
  toCredentialInput,
  type CredentialFormValues,
} from '@/pages/models/models/credentialForm'
import { makeCredential } from '@support/factories'

const valid: CredentialFormValues = { name: 'Home', provider: 'openai', baseUrl: '', verifyTls: true, apiKey: 'sk-1' }
const messages = (changes: Partial<CredentialFormValues>, editing = false) => {
  const result = createCredentialFormSchema({ editing }).safeParse({ ...valid, ...changes })
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe('createCredentialFormSchema', () => {
  it('accepts a name and a key', () => {
    expect(messages({})).toEqual([])
  })

  it('needs a name of at most 100 characters', () => {
    expect(messages({ name: '  ' })).toEqual([CREDENTIAL_ERRORS.nameRequired])
    expect(messages({ name: 'a'.repeat(101) })).toEqual([CREDENTIAL_ERRORS.nameTooLong])
  })

  it('needs a key, unless it is Ollama or the credential is being edited', () => {
    expect(messages({ apiKey: '' })).toEqual([CREDENTIAL_ERRORS.keyRequired])
    expect(messages({ apiKey: '' }, true)).toEqual([])
    expect(messages({ apiKey: '', provider: 'ollama', baseUrl: 'https://ollama.example.com' })).toEqual([])
  })

  it('checks the key for spaces and length', () => {
    expect(messages({ apiKey: 'has space' })).toEqual([CREDENTIAL_ERRORS.keyFormat])
    expect(messages({ apiKey: 'k'.repeat(1001) })).toEqual([CREDENTIAL_ERRORS.keyTooLong, ])
  })

  it('needs an address for Ollama', () => {
    expect(messages({ provider: 'ollama', apiKey: '' })).toEqual([CREDENTIAL_ERRORS.urlRequired])
  })

  it('checks the address', () => {
    expect(messages({ baseUrl: 'ftp://x' })).toEqual([CREDENTIAL_ERRORS.urlFormat])
    expect(messages({ baseUrl: 'HTTP://example.com' })).toEqual([CREDENTIAL_ERRORS.httpRequiresOptOut])
    expect(messages({ baseUrl: 'http://example.com', verifyTls: false })).toEqual([])
    expect(messages({ baseUrl: 'ftp://example.com', verifyTls: false })).toEqual([CREDENTIAL_ERRORS.urlFormat])
    expect(messages({ baseUrl: 'http://' })).toEqual([CREDENTIAL_ERRORS.urlFormat])
    expect(messages({ baseUrl: 'https://api.example.com/v1' })).toEqual([])
    expect(messages({ baseUrl: `https://${'a'.repeat(2050)}.com` })).toContain(CREDENTIAL_ERRORS.urlTooLong)
  })
})

describe('credentialFormDefaults', () => {
  it('starts empty, with OpenAI and TLS on', () => {
    expect(credentialFormDefaults(null)).toEqual({ name: '', provider: 'openai', baseUrl: '', verifyTls: true, apiKey: '' })
  })

  it('reopens an OpenAI-compatible endpoint as Custom', () => {
    const base_url = 'https://gateway.example.com/v1'
    expect(credentialFormDefaults(makeCredential({ base_url }))).toMatchObject({ provider: 'custom', baseUrl: base_url })
  })

  it('starts from a credential, without its key', () => {
    const local = makeCredential({ name: 'Local Ollama', provider: 'ollama', base_url: 'https://ollama.local', verify_tls: false })
    expect(credentialFormDefaults(local)).toEqual({ name: 'Local Ollama', provider: 'ollama', baseUrl: 'https://ollama.local', verifyTls: false, apiKey: '' })
  })
})

describe('toCredentialInput', () => {
  it('builds the request body', () => {
    expect(toCredentialInput({ ...valid, baseUrl: 'https://x.example.com' })).toEqual({
      name: 'Home',
      provider: 'openai',
      base_url: 'https://x.example.com',
      verify_tls: true,
      api_key: 'sk-1',
    })
  })

  it('leaves the key out when it is empty, which keeps the stored one', () => {
    expect(toCredentialInput({ ...valid, apiKey: '' }).api_key).toBeNull()
  })

  it('leaves TLS on without an address', () => {
    expect(toCredentialInput({ ...valid, verifyTls: false })).toMatchObject({ base_url: null, verify_tls: true })
  })

  it('turns TLS off only with an address', () => {
    expect(toCredentialInput({ ...valid, baseUrl: 'https://x.example.com', verifyTls: false }).verify_tls).toBe(false)
  })
})
