import { describe, expect, it } from 'vitest'
import { previewPages } from '@/pages/tools/pdf/utils/previewPages'
import type { PdfToolSettings } from '@/pages/tools/pdf/models/pdfTool'
const settings: PdfToolSettings = { text: '3, 1-2', level: 'medium', angle: '90', turn: 'all' }
describe('previewPages', () => {
  it('keeps merge and compression order', () => {
    for (const tool of ['merge', 'compress'] as const)
      expect(previewPages(tool, settings, 2)).toEqual([
        { page: 1, rotation: 0, group: 1 },
        { page: 2, rotation: 0, group: 1 },
      ])
  })
  it('retains the selected output order for extraction and reordering', () => {
    for (const tool of ['extract', 'reorder'] as const)
      expect(previewPages(tool, settings, 3)).toEqual([3, 1, 2].map((page) => ({ page, rotation: 0, group: 1 })))
  })
  it('preserves separate PDF groups in a split archive', () => {
    expect(previewPages('split', settings, 3)).toEqual([
      { page: 3, rotation: 0, group: 1 },
      { page: 1, rotation: 0, group: 2 },
      { page: 2, rotation: 0, group: 2 },
    ])
  })
  it('rotates all or selected pages', () => {
    expect(previewPages('rotate', settings, 2)).toEqual([1, 2].map((page) => ({ page, rotation: 90, group: 1 })))
    expect(previewPages('rotate', { ...settings, turn: 'some', text: '2', angle: '270' }, 2)).toEqual([
      { page: 1, rotation: 0, group: 1 },
      { page: 2, rotation: 270, group: 1 },
    ])
  })
  it.each(['split', 'extract', 'reorder', 'rotate'] as const)('rejects invalid %s settings', (tool) => {
    expect(previewPages(tool, { ...settings, text: '', turn: 'some' }, 3)).toHaveProperty('error')
  })
})
