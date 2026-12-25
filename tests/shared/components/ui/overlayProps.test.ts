import { describe, expect, it } from 'vitest'
import { noDescriptionProps } from '@/shared/components/ui/overlayProps'

describe('noDescriptionProps', () => {
  it('describes a dialog only when it has a description', () => {
    expect(noDescriptionProps('x')).toEqual({})
    expect(noDescriptionProps()).toEqual({ 'aria-describedby': undefined })
  })
})
