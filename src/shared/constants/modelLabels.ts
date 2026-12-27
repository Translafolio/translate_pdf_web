import type { TokenUsage } from '../models/api'

/** The jobs that each can have their own model. */
export const MODEL_STEP_LABELS: Record<TokenUsage['step'], string> = {
  translation: 'Translation',
  ocr: 'OCR',
  layout: 'Layout',
  font_selection: 'Font selection',
}

export const MODEL_LABELS = {
  placeholder: 'Search or type a model name',
  chooseCredential: 'Choose a credential to see its models.',
  modelsEmpty: 'No models listed. Type a model ID manually.',
  modelsFailed: 'Couldn’t load models. Test the connection or type a model name.',
  refreshModels: 'Refresh models',
  modelsLoading: 'Loading models…',
  readsImages: 'Reads images',
  textOnly: 'Text only',
  context: (tokens: string) => `${tokens} context`,
  output: (tokens: string) => `${tokens} output`,
  unknown: "Not in the catalogue. Any model your provider offers still works.",
  needsVision: "This model can't read images, which LLM OCR needs. Choose one marked “Reads images”.",
  unreportedCalls: (unreported: number, calls: number) =>
    `${unreported} of ${calls} model calls came back without a token count, so the real numbers are higher.`,
} as const
