import { expect, it } from 'vitest'
import { FOLDER_NAME_MAX_LENGTH, UNSORTED_FOLDER } from '@/shared/models/folders'

it('names the folder of files in no folder and the longest folder name', () => {
  expect(UNSORTED_FOLDER).toBe('unsorted')
  expect(FOLDER_NAME_MAX_LENGTH).toBe(60)
})
