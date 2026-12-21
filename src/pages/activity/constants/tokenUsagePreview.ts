/**
 * Sample token usage for the preview card (PLAN.md §5.5). The API doesn't
 * report token counts, so these numbers are illustrative only.
 */
export const TOKEN_USAGE_PREVIEW = [
  { id: 'translation', step: 'Translation', model: 'gpt-4o-mini', tokens: 182_400 },
  { id: 'layout', step: 'Layout', model: 'gpt-4o', tokens: 96_300 },
  { id: 'font_selection', step: 'Font selection', model: 'gpt-4o-mini', tokens: 12_800 },
  { id: 'ocr', step: 'OCR', model: 'gpt-4o', tokens: 41_200 },
] as const
