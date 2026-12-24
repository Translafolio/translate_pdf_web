import { describe, expect, it } from 'vitest'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'

describe('FOLDER_LABELS', () => {
  it('names the actions of a folder', () => {
    expect(FOLDER_LABELS.actionsFor('Manga')).toBe('Actions for folder Manga')
  })

  it('counts documents in the singular and the plural', () => {
    expect(FOLDER_LABELS.count(1)).toBe('1 document')
    expect(FOLDER_LABELS.count(3)).toBe('3 documents')
  })

  it('gives the limit of a name', () => {
    expect(FOLDER_LABELS.nameTooLong(60)).toBe('Use at most 60 characters.')
  })

  it('names the document being moved', () => {
    expect(FOLDER_LABELS.moveText('Manga')).toBe('Choose where “Manga” goes.')
  })

  it('tells what happens to the documents of a deleted folder', () => {
    expect(FOLDER_LABELS.deleteText('Manga', 0)).toBe('“Manga” is empty.')
    expect(FOLDER_LABELS.deleteText('Manga', 1)).toContain('1 document. It stays')
    expect(FOLDER_LABELS.deleteText('Manga', 2)).toContain('2 documents. They stay')
  })
})
