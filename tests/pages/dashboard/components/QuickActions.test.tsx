import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import QuickActions from '@/pages/dashboard/components/QuickActions'
import { QUICK_ACTIONS } from '@/pages/dashboard/constants/dashboardCopy'

describe('QuickActions', () => {
  it('links to every tool', async () => {
    await renderWithRouter(<QuickActions />)
    const expected = {
      translate: '/translate',
      imagesToPdf: '/tools/images-to-pdf',
      ocr: '/tools/ocr',
      pdfTools: '/tools/pdf',
    } as const
    for (const [key, href] of Object.entries(expected)) {
      const { title } = QUICK_ACTIONS[key as keyof typeof expected]
      expect(screen.getByRole('link', { name: new RegExp(title) })).toHaveAttribute('href', href)
    }
  })
})
