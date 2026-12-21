import { z } from 'zod'
import type { Series } from '../../../../shared/models/api'
import { GLOSSARY_ERRORS, MAX_ALIASES } from '../constants/glossaryCopy'

/** Mirrors the API's `Series` rules (openapi.yaml), with readable messages. */
export const SeriesFormSchema = z.object({
  title: z.string().trim().min(1, GLOSSARY_ERRORS.titleRequired).max(255, GLOSSARY_ERRORS.titleTooLong),
  aliases: z
    .array(
      z.object({
        value: z.string().trim().min(1, GLOSSARY_ERRORS.aliasRequired).max(255, GLOSSARY_ERRORS.aliasTooLong),
      }),
    )
    .max(MAX_ALIASES, GLOSSARY_ERRORS.tooManyAliases),
})

export type SeriesFormValues = z.infer<typeof SeriesFormSchema>

export const SERIES_FORM_DEFAULTS: SeriesFormValues = { title: '', aliases: [] }

export const toSeries = (values: SeriesFormValues): Series => ({
  title: values.title,
  aliases: [...new Set(values.aliases.map((alias) => alias.value))],
})
