import { z } from 'zod'
import { credentialProvider, PROVIDER_VALUES } from '../../../shared/constants/providers'
import type { LlmCredential, LlmCredentialInput } from '../../../shared/models/api'
import { CREDENTIAL_ERRORS } from '../constants/modelsCopy'

const API_KEY_PATTERN = /^[\x21-\x7E]+$/
const URL_PATTERN = /^https?:\/\/[^\s/$.?#][^\s]*$/i

export type CredentialFormContext = {
  /** Editing keeps the stored key when the key field is left empty. */
  editing: boolean
}

/** Mirrors the API's `LlmCredentialInput` rules (openapi.yaml), with readable messages. */
export const createCredentialFormSchema = ({ editing }: CredentialFormContext) =>
  z
    .object({
      name: z.string().trim().min(1, CREDENTIAL_ERRORS.nameRequired).max(100, CREDENTIAL_ERRORS.nameTooLong),
      provider: z.enum(PROVIDER_VALUES),
      baseUrl: z.string().trim().max(2048, CREDENTIAL_ERRORS.urlTooLong),
      verifyTls: z.boolean(),
      apiKey: z.string().trim().max(1000, CREDENTIAL_ERRORS.keyTooLong),
    })
    .superRefine((values, context) => {
      const ollama = values.provider === 'ollama'
      if ((ollama || values.provider === 'custom') && values.baseUrl === '') {
        context.addIssue({ code: 'custom', path: ['baseUrl'], message: CREDENTIAL_ERRORS.urlRequired })
      }
      if (values.baseUrl !== '' && (values.baseUrl.length < 8 || !URL_PATTERN.test(values.baseUrl))) {
        context.addIssue({ code: 'custom', path: ['baseUrl'], message: CREDENTIAL_ERRORS.urlFormat })
      } else if (values.verifyTls && /^http:/i.test(values.baseUrl)) {
        context.addIssue({ code: 'custom', path: ['baseUrl'], message: CREDENTIAL_ERRORS.httpRequiresOptOut })
      }
      if (values.apiKey !== '' && !API_KEY_PATTERN.test(values.apiKey)) {
        context.addIssue({ code: 'custom', path: ['apiKey'], message: CREDENTIAL_ERRORS.keyFormat })
      }
      if (!editing && !ollama && values.apiKey === '') {
        context.addIssue({ code: 'custom', path: ['apiKey'], message: CREDENTIAL_ERRORS.keyRequired })
      }
    })

export type CredentialFormValues = z.infer<ReturnType<typeof createCredentialFormSchema>>

export const credentialFormDefaults = (credential: LlmCredential | null): CredentialFormValues => ({
  name: credential?.name ?? '',
  provider: credential ? credentialProvider(credential) : 'openai',
  baseUrl: credential?.base_url ?? '',
  verifyTls: credential?.verify_tls ?? true,
  apiKey: '',
})

/** The request body. An empty key is left out when editing, which keeps the stored one. */
export const toCredentialInput = (values: CredentialFormValues): LlmCredentialInput => {
  const baseUrl = values.baseUrl === '' ? null : values.baseUrl
  return {
    name: values.name,
    provider: values.provider === 'custom' ? 'openai' : values.provider,
    base_url: baseUrl,
    // Turning verification off is only possible with a custom endpoint.
    verify_tls: baseUrl === null ? true : values.verifyTls,
    api_key: values.apiKey === '' ? null : values.apiKey,
  }
}
