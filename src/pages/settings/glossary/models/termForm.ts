import { z } from 'zod'
import type { GlossaryTerm } from '../../../../shared/models/api'
import { GLOSSARY_ERRORS, MAX_TRANSLATIONS, TERM_KINDS } from '../constants/glossaryCopy'

const TERM_KIND_VALUES = TERM_KINDS.map((kind) => kind.value) as [GlossaryTerm['kind'], ...GlossaryTerm['kind'][]]

/** Mirrors the API's `GlossaryTerm` rules (openapi.yaml), with readable messages. */
export const TermFormSchema = z
  .object({
    series: z.string().trim().min(1, GLOSSARY_ERRORS.seriesRequired).max(255, GLOSSARY_ERRORS.titleTooLong),
    sourceLanguage: z.string().min(2, GLOSSARY_ERRORS.languageRequired).max(35),
    sourceTerm: z.string().trim().min(1, GLOSSARY_ERRORS.termRequired).max(255, GLOSSARY_ERRORS.termTooLong),
    kind: z.enum(TERM_KIND_VALUES),
    translations: z
      .array(
        z.object({
          language: z.string().min(2, GLOSSARY_ERRORS.languageRequired).max(35),
          text: z
            .string()
            .trim()
            .min(1, GLOSSARY_ERRORS.translationRequired)
            .max(255, GLOSSARY_ERRORS.translationTooLong),
        }),
      )
      .min(1, GLOSSARY_ERRORS.translationsRequired)
      .max(MAX_TRANSLATIONS, GLOSSARY_ERRORS.tooManyTranslations),
  })
  .superRefine((values, context) => {
    const seen = new Set<string>()
    values.translations.forEach((row, index) => {
      if (row.language === '') return
      if (seen.has(row.language)) {
        context.addIssue({
          code: 'custom',
          path: ['translations', index, 'language'],
          message: GLOSSARY_ERRORS.duplicateLanguage,
        })
      }
      seen.add(row.language)
    })
  })

export type TermFormValues = z.infer<typeof TermFormSchema>

export const EMPTY_TRANSLATION: TermFormValues['translations'][number] = { language: '', text: '' }

export const TERM_FORM_DEFAULTS: TermFormValues = {
  series: '',
  sourceLanguage: '',
  sourceTerm: '',
  kind: 'other',
  translations: [EMPTY_TRANSLATION],
}

export const toGlossaryTerm = (values: TermFormValues): GlossaryTerm => ({
  series: values.series,
  source_language: values.sourceLanguage,
  source_term: values.sourceTerm,
  kind: values.kind,
  translations: Object.fromEntries(values.translations.map((row) => [row.language, row.text])),
})
