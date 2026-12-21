/**
 * Readable names for the generated API schemas (api.gen.ts, from
 * ../translate_pdf_api/openapi/openapi.yaml via `bun run gen:api`).
 * Never edit api.gen.ts by hand.
 */
import type { components } from './api.gen'

type Schemas = components['schemas']

export type Problem = Schemas['Problem']
export type ProblemCode = Schemas['ProblemCode']
export type FieldError = Schemas['FieldError']
export type User = Schemas['User']
export type Session = Schemas['Session']
export type SignUp = Schemas['SignUp']
export type Login = Schemas['Login']
export type LlmProvider = Schemas['LlmProvider']
export type LlmCredential = Schemas['LlmCredential']
export type LlmCredentialInput = Schemas['LlmCredentialInput']
export type LlmSettings = Schemas['LlmSettings']
export type LlmStepSettings = Schemas['LlmStepSettings']
export type PdfFile = Schemas['File']
export type FilePage = Schemas['FilePage']
export type FileRunState = Schemas['FileRunState']
export type StorageUsage = Schemas['StorageUsage']
export type RunOptions = Schemas['RunOptions']
export type RunStatus = Schemas['RunStatus']
export type RunStepName = Schemas['RunStepName']
export type RunStep = Schemas['RunStep']
export type RunError = Schemas['RunError']
export type RunErrorCause = Schemas['RunErrorCause']
export type KnownLlmModel = Schemas['KnownLlmModel']
export type Run = Schemas['Run']
export type RunPage = Schemas['RunPage']
export type RunEvent = Schemas['RunEvent']
export type BoundingBox = Schemas['BoundingBox']
export type TextBlock = Schemas['TextBlock']
export type BlockEdit = Schemas['BlockEdit']
export type RenderRequest = Schemas['RenderRequest']
export type Series = Schemas['Series']
export type GlossaryTerm = Schemas['GlossaryTerm']
export type Language = Schemas['Language']
