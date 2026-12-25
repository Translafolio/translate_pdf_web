import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PanelAnchor, RailAnchor, TabAnchor } from '@/shared/components/layout/linkAnchors'

describe('RailAnchor', () => {
  it('is named by its label and hides its icon from readers', () => {
    render(<RailAnchor href="/documents" label="Documents" icon={<svg data-testid="icon" />} className="extra" />)
    const link = screen.getByRole('link', { name: 'Documents' })
    expect(link).toHaveAttribute('href', '/documents')
    expect(link).toHaveClass('extra')
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('PanelAnchor', () => {
  it('shows its text after the icon, with something trailing when there is', () => {
    const { rerender } = render(
      <PanelAnchor href="/storage" icon={<svg />} trailing={<span>3</span>}>
        Storage
      </PanelAnchor>,
    )
    expect(screen.getByRole('link')).toHaveTextContent('Storage3')
    rerender(
      <PanelAnchor href="/storage" icon={<svg />}>
        Storage
      </PanelAnchor>,
    )
    expect(screen.getByRole('link')).toHaveTextContent(/^Storage$/)
  })
})

describe('TabAnchor', () => {
  it('shows its text after the icon', () => {
    render(
      <TabAnchor href="/tools" icon={<svg />} className="extra">
        Tools
      </TabAnchor>,
    )
    expect(screen.getByRole('link', { name: 'Tools' })).toHaveClass('extra')
  })
})
