export const MODEL_LABELS = {
  placeholder: 'Search or type a model name',
  chooseCredential: 'Choose a credential to see its models.',
  readsImages: 'Reads images',
  textOnly: 'Text only',
  context: (tokens: string) => `${tokens} context`,
  output: (tokens: string) => `${tokens} output`,
  unknown: "Not in the catalogue. Any model your provider offers still works.",
  needsVision: "This model can't read images, which LLM OCR needs. Choose one marked “Reads images”.",
} as const
