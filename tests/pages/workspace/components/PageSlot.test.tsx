import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PageSlot, { type PageSlotProps } from '@/pages/workspace/components/PageSlot'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'

const { seen } = vi.hoisted(() => ({ seen: { page: null as null | Record<string, unknown> } }))
vi.mock('@/shared/components/pdf/PdfPage', () => ({
  default: (props: Record<string, unknown> & { children: unknown }) => {
    seen.page = props
    return props.children
  },
}))

const doc = {} as never
const show = (changes: Partial<PageSlotProps> = {}) =>
  render(<PageSlot document={doc} pageNumber={2} width={400} aspect={1.5} label="Original page 2" pill={2} {...changes} />)

describe('PageSlot', () => {
  describe('a page of the PDF', () => {
    it('draws the page, in the width, with the aspect and the picture to show until it is drawn', () => {
      show({ preview: 'blob:p' })
      expect(seen.page).toMatchObject({ document: doc, pageNumber: 2, width: 400, aspectHint: 1.5, label: 'Original page 2', preview: 'blob:p' })
    })

    it('puts the number of the page in a pill, hidden from assistive technology', () => {
      const { container } = show({ pill: 7 })
      const pill = container.querySelector('[aria-hidden="true"]')
      expect(pill).toHaveTextContent('7')
    })

    it('draws the page by its number in the PDF, and the pill by its number in the original', () => {
      show({ pageNumber: 1, pill: 5 })
      expect(seen.page?.pageNumber).toBe(1)
      expect(screen.getByText('5')).toBeInTheDocument()
    })
  })

  describe('while the PDF opens', () => {
    it('shows an empty sheet of the right size, marked as busy', () => {
      const { container } = show({ document: null, width: 400, aspect: 1.5 })
      const sheet = container.firstElementChild as HTMLElement
      expect(sheet).toHaveAttribute('aria-busy', 'true')
      expect(sheet).toHaveStyle({ width: '400px', height: '600px' })
      expect(sheet).toHaveAttribute('data-preview', 'false')
      expect(screen.queryByRole('img')).not.toBeInTheDocument()
    })

    it('shows the picture of the page, when there is one', () => {
      const { container } = show({ document: null, preview: 'blob:p' })
      expect(screen.getByRole('img', { name: 'Original page 2' })).toHaveAttribute('src', 'blob:p')
      expect(container.firstElementChild).toHaveAttribute('data-preview', 'true')
    })

    it('assumes the shape of a US Letter page before the aspect is known', () => {
      const { container } = show({ document: null, width: 850, aspect: null })
      expect(container.firstElementChild).toHaveStyle({ height: `${Math.round(850 * (11 / 8.5))}px` })
    })
  })

  describe('a page the run skipped', () => {
    it('says so, in a sheet of the right size', () => {
      const { container } = show({ pageNumber: null, width: 300, aspect: 2 })
      expect(screen.getByText(WORKSPACE_COPY.notInRun)).toBeInTheDocument()
      expect(container.firstElementChild).toHaveStyle({ width: '300px', height: '600px' })
    })

    it('says so even before the PDF is open', () => {
      show({ pageNumber: null, document: null })
      expect(screen.getByText(WORKSPACE_COPY.notInRun)).toBeInTheDocument()
    })
  })
})
