import { describe, expect, it } from 'vitest'
import { baseName, cleanFileName, resultFileName } from '@/pages/tools/utils/resultFileName'

describe('cleanFileName', () => {
  it('keeps a plain name', () => {
    expect(cleanFileName('report')).toBe('report')
  })

  it('replaces slashes and control characters with a space', () => {
    expect(cleanFileName('  a/b\\c\u0007d  ')).toBe('a b c d')
  })

  it('replaces marks that change the direction of the text', () => {
    expect(cleanFileName('a\u202Eb')).toBe('a b')
  })

  it('leaves nothing of a name that is only dots or spaces', () => {
    expect(cleanFileName('...')).toBe('')
    expect(cleanFileName('  ')).toBe('')
  })

  it('cuts a name once it is too long to send', () => {
    expect(cleanFileName('é'.repeat(400))).toHaveLength(150)
  })
})

describe('baseName', () => {
  it.each(['report.PDF', 'report.png', 'report.jpg', 'report.jpeg', 'report.webp'])('drops the extension of %s', (name) => {
    expect(baseName(name)).toBe('report')
  })

  it('keeps another extension', () => {
    expect(baseName('report.txt')).toBe('report.txt')
  })
})

describe('resultFileName', () => {
  it('puts the ending after the name of the source', () => {
    expect(resultFileName('report.pdf', '-pages.zip')).toBe('report-pages.zip')
  })

  it('calls a source without a usable name document', () => {
    expect(resultFileName('...', '.pdf')).toBe('document.pdf')
  })
})
