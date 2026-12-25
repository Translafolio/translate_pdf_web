import { describe, expect, it } from 'vitest'
import { buttonClasses } from '@/shared/components/ui/buttonClasses'

describe('buttonClasses', () => {
  it('gives its look to other elements', () => {
    expect(buttonClasses()).toBeTypeOf('string')
    expect(buttonClasses({ variant: 'primary', size: 'sm', iconOnly: true, fullWidth: true, className: 'extra' })).toContain('extra')
  })
})
