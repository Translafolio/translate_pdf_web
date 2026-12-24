import { describe, expect, it } from 'vitest'
import { readAllPages, readExtraction, readPagesAfter } from '@/pages/tools/ocr/utils/readExtraction'
import { makeExtraction } from '@support/factories'
import { mockGet } from '@support/mockApi'

const pages = (from: number, count: number) => Array.from({ length: count }, (_, index) => ({ page: from + index, text: `p${from + index}` }))
const signal = () => new AbortController().signal

describe('readExtraction', () => {
  it('reads one extraction', async () => {
    const get = mockGet({ '/text-extractions/{extraction_id}': makeExtraction({ id: 'ext-1' }) })
    await expect(readExtraction('ext-1', signal())).resolves.toMatchObject({ id: 'ext-1' })
    expect(get).toHaveBeenCalledWith('/text-extractions/{extraction_id}', expect.objectContaining({ params: { path: { extraction_id: 'ext-1' } } }))
  })
})

describe('readPagesAfter', () => {
  it('reads the next pages after a page number', async () => {
    const get = mockGet({ '/text-extractions/{extraction_id}/pages': pages(3, 2) })
    await expect(readPagesAfter('ext-1', 2, 25, signal())).resolves.toEqual(pages(3, 2))
    expect(get).toHaveBeenCalledWith('/text-extractions/{extraction_id}/pages', expect.objectContaining({ params: { path: { extraction_id: 'ext-1' }, query: { after: 2, limit: 25 } } }))
  })
})

describe('readAllPages', () => {
  it('reads 200 at a time, until a request is short', async () => {
    const after: number[] = []
    mockGet({
      '/text-extractions/{extraction_id}/pages': (init: { params: { query: { after: number } } }) => {
        after.push(init.params.query.after)
        return init.params.query.after === 0 ? pages(1, 200) : pages(201, 3)
      },
    })
    expect(await readAllPages('ext-1', signal())).toHaveLength(203)
    expect(after).toEqual([0, 200])
  })

  it('stops after one short request', async () => {
    const get = mockGet({ '/text-extractions/{extraction_id}/pages': pages(1, 2) })
    expect(await readAllPages('ext-1', signal())).toHaveLength(2)
    expect(get).toHaveBeenCalledTimes(1)
  })

  it('is nothing for an extraction without pages', async () => {
    mockGet({ '/text-extractions/{extraction_id}/pages': [] })
    expect(await readAllPages('ext-1', signal())).toEqual([])
  })
})
