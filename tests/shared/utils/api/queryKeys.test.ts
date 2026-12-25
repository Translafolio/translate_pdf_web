import { describe, expect, it } from 'vitest'
import { queryKeys } from '@/shared/utils/api/queryKeys'

describe('queryKeys', () => {
  it('nests the lists of files under the files key, so one invalidation reaches them all', () => {
    const root = queryKeys.files[0]
    for (const key of [
      queryKeys.fileLists,
      queryKeys.filePages({}, 20),
      queryKeys.allFiles,
      queryKeys.storageUsage,
      queryKeys.fileDetails,
      queryKeys.file('f1'),
      queryKeys.recentExtractions,
      queryKeys.extraction('e1'),
    ]) {
      expect(key[0]).toBe(root)
    }
  })

  it('keeps extracted text out of the files key', () => {
    expect(queryKeys.extractedPages('e1')[0]).not.toBe('files')
    expect(queryKeys.extractedText('e1')).toEqual(['extracted-text', 'e1', 'all'])
  })

  it('puts the arguments in the key', () => {
    expect(queryKeys.filePages({ q: 'a' }, 10)).toEqual(['files', 'pages', { q: 'a' }, 10])
    expect(queryKeys.fileRuns('f1')).toEqual(['runs', 'file', 'f1'])
    expect(queryKeys.run('r1')).toEqual(['runs', 'detail', 'r1'])
    expect(queryKeys.runEvents('r1')).toEqual(['runs', 'events', 'r1'])
    expect(queryKeys.pageBlocks('r1', 3)).toEqual(['runs', 'blocks', 'r1', 3])
    expect(queryKeys.recentTokenUsage(7)).toEqual(['token-usage', 7])
    expect(queryKeys.knownModels('openai')).toEqual(['llm-models', 'openai'])
    expect(queryKeys.thumbnail('f1')).toEqual(['thumbnail', 'f1'])
  })

  it('has the plain keys', () => {
    expect([
      queryKeys.currentUser,
      queryKeys.folders,
      queryKeys.runs,
      queryKeys.recentRuns,
      queryKeys.tokenUsage,
      queryKeys.languages,
      queryKeys.llmSettings,
      queryKeys.credentials,
    ]).toHaveLength(8)
  })
})
