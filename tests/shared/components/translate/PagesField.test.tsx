import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import PagesField from '@/shared/components/translate/PagesField'

const input = (name: string) => ({ name, onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() })
const inputs = { pageList: input('pageList'), skipPages: input('skipPages') }
const show = (pageList: string, skipPages: string, pageCount: number | null) => (
  <PagesField {...{ pageList, skipPages, pageCount, inputs }} errors={{}} />
)
it('shows both fields and updates the net count as selections change', () => {
  const view = render(show('', '', null))
  expect(screen.getByLabelText('Pages to include')).toHaveAttribute('placeholder', 'All pages')
  expect(screen.getByLabelText('Pages to skip')).toBeVisible()
  view.rerender(show('1-100,110,120', '50,56', 150))
  expect(screen.getByText('100 pages selected.')).toBeVisible()
  view.rerender(show('1', '', 1))
  expect(screen.getByText('1 page selected.')).toBeVisible()
  view.rerender(show('1', '1', 1))
  expect(screen.queryByText(/selected/)).not.toBeInTheDocument()
})
