import { z } from 'zod'

/**
 * Zod tests whether it may compile code, which the page's security policy
 * refuses and reports. Import this before any module that defines a schema.
 */
z.config({ jitless: true })
