import { describe, expect, it } from 'vitest'
import type { Folder } from '@/shared/models/api'
import { UNSORTED_FOLDER } from '@/shared/models/folders'
import { DOCUMENTS_COPY } from '@/pages/documents/constants/documentsCopy'
import { folderHeading, isMissingFolder } from '@/pages/documents/utils/folderHeading'

const folders = [{ id: 'f1', name: 'Alpha', file_count: 1 }] as Folder[]
const loaded = { folders, loaded: true } as never
const loading = { folders: [], loaded: false } as never

describe('isMissingFolder', () => {
  it('knows a folder is missing only once the folders are loaded', () => {
    expect(isMissingFolder(undefined, loaded)).toBe(false)
    expect(isMissingFolder(UNSORTED_FOLDER, loaded)).toBe(false)
    expect(isMissingFolder('f1', loaded)).toBe(false)
    expect(isMissingFolder('gone', loaded)).toBe(true)
    expect(isMissingFolder('gone', { folders, loaded: false } as never)).toBe(false)
  })
})

describe('folderHeading', () => {
  it('has none for the whole library', () => {
    expect(folderHeading(undefined, loaded)).toBeNull()
  })

  it('titles the unsorted documents', () => {
    expect(folderHeading(UNSORTED_FOLDER, loaded)).toEqual({ title: DOCUMENTS_COPY.unsortedTitle, description: DOCUMENTS_COPY.unsortedText })
  })

  it('titles a folder by its name, or generically while it is unknown', () => {
    expect(folderHeading('f1', loaded)).toEqual({ title: 'Alpha', description: DOCUMENTS_COPY.folderText })
    expect(folderHeading('f1', loading)?.title).toBe(DOCUMENTS_COPY.folderTitle)
  })

  it('has no description for a folder that is gone', () => {
    expect(folderHeading('gone', loaded)).toEqual({ title: DOCUMENTS_COPY.folderTitle, description: undefined })
  })
})
