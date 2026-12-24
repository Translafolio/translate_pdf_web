import { describe, expect, it, vi } from 'vitest'
import ExtractionPage from '@/pages/tools/ocr/ExtractionPage'
import { renderPage } from '@support/renderPage'

const { seen } = vi.hoisted(() => ({ seen: { renders: [] as string[], mounts: 0 } }))
vi.mock('@/pages/tools/ocr/components/ExtractionBody', async () => {
  const { useEffect } = await import('react')
  return {
    default: function Body({ extractionId }: { extractionId: string }) {
      seen.renders.push(extractionId)
      useEffect(() => {
        seen.mounts += 1
      }, [])
      return extractionId
    },
  }
})

describe('ExtractionPage', () => {
  it('shows the extraction of the address', async () => {
    seen.renders = []
    const { container } = await renderPage(<ExtractionPage />, { path: '/tools/ocr/$extractionId', url: '/tools/ocr/ext-7' })
    expect(container).toHaveTextContent('ext-7')
    expect(seen.renders.at(-1)).toBe('ext-7')
  })

  it('starts over for another extraction, so nothing of the last one is kept', async () => {
    seen.mounts = 0
    const { router, container } = await renderPage(<ExtractionPage />, { path: '/tools/ocr/$extractionId', url: '/tools/ocr/ext-7' })
    await router.navigate({ to: '/tools/ocr/$extractionId', params: { extractionId: 'ext-8' } })
    await vi.waitFor(() => expect(container).toHaveTextContent('ext-8'))
    expect(seen.mounts).toBe(2)
  })
})
