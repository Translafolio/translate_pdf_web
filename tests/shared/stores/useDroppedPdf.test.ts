import { beforeEach, describe, expect, it } from 'vitest'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'

beforeEach(() => useDroppedPdf.setState({ file: null }))

describe('useDroppedPdf', () => {
  it('carries a dropped file', () => {
    const file = new File([''], 'a.pdf')
    useDroppedPdf.getState().setFile(file)
    expect(useDroppedPdf.getState().file).toBe(file)
    useDroppedPdf.getState().setFile(null)
    expect(useDroppedPdf.getState().file).toBeNull()
  })
})
