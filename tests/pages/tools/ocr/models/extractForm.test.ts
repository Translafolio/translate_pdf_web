import { describe, expect, it } from 'vitest'
import { EXTRACT_ERRORS } from '@/pages/tools/ocr/constants/ocrCopy'
import { extractFormSchema, readsPicture, type ExtractFormValues } from '@/pages/tools/ocr/models/extractForm'
import { extractFormDefaults } from '@/pages/tools/ocr/utils/extractOptions'

const values = (changes: Partial<ExtractFormValues> = {}): ExtractFormValues => ({ ...extractFormDefaults('ja-JP', null), ...changes })
const pdf = new File(['x'], 'a.pdf', { type: 'application/pdf' })
const picture = new File(['x'], 'a.png', { type: 'image/png' })
const issues = (candidate: ExtractFormValues) => {
  const result = extractFormSchema.safeParse(candidate)
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe('readsPicture', () => {
  it('is true for an uploaded picture', () => {
    expect(readsPicture({ source: 'upload', upload: picture })).toBe(true)
  })

  it('is false for an uploaded PDF, nothing uploaded, or a document of the account', () => {
    expect(readsPicture({ source: 'upload', upload: pdf })).toBe(false)
    expect(readsPicture({ source: 'upload', upload: null })).toBe(false)
    expect(readsPicture({ source: 'existing', upload: picture })).toBe(false)
  })
})

describe('extractFormSchema', () => {
  it('takes an uploaded PDF, or a picture', () => {
    expect(issues(values({ upload: pdf }))).toEqual([])
    expect(issues(values({ upload: picture }))).toEqual([])
  })

  it('takes a document of the account', () => {
    expect(issues(values({ source: 'existing', fileId: 'file-7', pageCount: 9 }))).toEqual([])
  })

  it('asks for a file to upload', () => {
    expect(issues(values())).toEqual([EXTRACT_ERRORS.fileRequired])
  })

  it('asks for a document to read', () => {
    expect(issues(values({ source: 'existing', fileId: '' }))).toEqual([EXTRACT_ERRORS.documentRequired])
  })

  it('refuses a file that is neither a PDF nor a picture', () => {
    expect(issues(values({ upload: new File(['x'], 'a.txt', { type: 'text/plain' }) }))).toEqual([EXTRACT_ERRORS.fileType])
  })

  it('asks for the language', () => {
    expect(issues(values({ upload: pdf, language: '' }))).toEqual([EXTRACT_ERRORS.languageRequired])
  })

  it('checks the pages of a PDF', () => {
    expect(issues(values({ upload: pdf, pagesMode: 'list', pageList: '' }))).not.toEqual([])
  })

  it('does not check the pages of a picture', () => {
    expect(issues(values({ upload: picture, pagesMode: 'list', pageList: '' }))).toEqual([])
  })

  it('refuses values the API does not know', () => {
    expect(issues(values({ upload: pdf, ocrEngine: 'other' as never }))).not.toEqual([])
  })
})
