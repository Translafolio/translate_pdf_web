import { describe, expect, it } from 'vitest'
import { translateFormDefaults } from '@/shared/utils/translateOptions'
import { translateFormSchema, type TranslateFormValues } from '@/shared/models/translateForm'

const pdf = () => new File(['%PDF'], 'book.pdf', { type: 'application/pdf' })

const validValues = (changes: Partial<TranslateFormValues> = {}): TranslateFormValues => ({
  ...translateFormDefaults({ sourceLanguage: 'ja', targetLanguage: 'en' }, pdf()),
  ...changes,
})

/** Messages of the issues, by field path. */
const issues = (values: TranslateFormValues) => {
  const result = translateFormSchema.safeParse(values)
  return Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]))
}

describe('translateFormSchema', () => {
  it('accepts a PDF and a language pair', () => {
    expect(translateFormSchema.safeParse(validValues()).success).toBe(true)
  })

  describe('file', () => {
    it('needs an upload', () => {
      expect(issues(validValues({ upload: null }))).toEqual({ upload: 'Choose a PDF to translate.' })
    })

    it('refuses a file that is not a PDF', () => {
      const upload = new File(['x'], 'notes.txt', { type: 'text/plain' })
      expect(issues(validValues({ upload }))).toEqual({ upload: 'Only PDF files can be translated.' })
    })

    it('needs one of the stored documents when using one', () => {
      expect(issues(validValues({ source: 'existing', fileId: '' }))).toEqual({
        fileId: 'Choose one of your documents.',
      })
      expect(translateFormSchema.safeParse(validValues({ source: 'existing', fileId: 'f1' })).success).toBe(true)
    })
  })

  describe('languages', () => {
    it('needs both', () => {
      expect(issues(validValues({ sourceLanguage: '', targetLanguage: '' }))).toEqual({
        sourceLanguage: 'Choose the language of the document.',
        targetLanguage: 'Choose the language to translate into.',
      })
    })

    it('refuses the same language twice', () => {
      expect(issues(validValues({ sourceLanguage: 'ja', targetLanguage: 'ja' }))).toEqual({
        targetLanguage: 'Choose a language different from the original.',
      })
    })
  })

  describe('custom model', () => {
    const custom = (changes: Partial<TranslateFormValues>) =>
      issues(validValues({ customModel: true, credentialId: 'c1', model: 'gpt-x', ...changes }))

    it('accepts a credential and a model name', () => {
      expect(custom({})).toEqual({})
    })

    it('needs both', () => {
      expect(custom({ credentialId: '', model: '' })).toEqual({
        credentialId: 'Choose a credential.',
        model: 'Enter the model name.',
      })
    })

    it('refuses names with spaces or more than 80 characters', () => {
      const message = 'Use the provider’s model name, without spaces, in at most 80 characters.'
      expect(custom({ model: 'two words' })).toEqual({ model: message })
      expect(custom({ model: 'm'.repeat(81) })).toEqual({ model: message })
    })

    it('ignores the model fields when not used', () => {
      expect(issues(validValues({ customModel: false, credentialId: '', model: '' }))).toEqual({})
    })
  })

  it('checks the pages it is given', () => {
    expect(issues(validValues({ pageList: '4-2' }))).toEqual({
      pageList: 'Use page numbers and ascending ranges, such as 1-10, 14, 20.',
    })
  })
})
