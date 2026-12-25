import { describe, expect, it } from 'vitest'
import { UI_LABELS } from '@/shared/constants/uiLabels'

describe('UI_LABELS', () => {
  it('names what a search field looks in', () => {
    expect(UI_LABELS.searchIn('Documents')).toBe('Search documents')
  })

  it('names the suggestions of a field', () => {
    expect(UI_LABELS.suggestions('Models')).toBe('Models suggestions')
  })
})
