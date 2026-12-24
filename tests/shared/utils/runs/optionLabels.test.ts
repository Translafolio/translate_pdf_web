import { describe, expect, it } from 'vitest'
import { optionLabels } from '@/shared/utils/runs/optionLabels'

describe('optionLabels', () => {
  it('writes the names people know the options by', () => {
    expect(
      optionLabels({ document_type: 'manga', ocr_engine: 'rapidtess', ocr_quality: 'medium_low' }),
    ).toEqual({ documentType: 'Manga', ocrEngine: 'Tesseract', ocrQuality: 'Medium-low' })
  })

  it('falls back to the value an option does not know', () => {
    const labels = optionLabels({ document_type: 'x', ocr_engine: 'y', ocr_quality: 'z' } as never)
    expect(labels).toEqual({ documentType: 'x', ocrEngine: 'y', ocrQuality: 'z' })
  })
})
