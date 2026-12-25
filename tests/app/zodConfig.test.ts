import { describe, expect, it } from 'vitest'
import { z } from 'zod'

describe('zod', () => {
  it('does not compile code, which the page’s policy refuses', async () => {
    await import('@/app/zodConfig')
    expect(z.config().jitless).toBe(true)
  })
})
