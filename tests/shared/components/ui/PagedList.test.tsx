import { render, screen, fireEvent } from '@testing-library/react'
import { expect, it } from 'vitest'
import PagedList from '@/shared/components/ui/PagedList'
it('shows a page at a time and clamps the last page when entries are removed', () => {
  const list = (items: string[]) => (
    <PagedList label="Items" size={1} items={items}>
      {(part) => <p>{part}</p>}
    </PagedList>
  )
  const view = render(list(['one', 'two']))
  fireEvent.click(screen.getByText('Next'))
  expect(screen.getByText('two')).toBeVisible()
  fireEvent.click(screen.getByText('Previous'))
  expect(screen.getByText('one')).toBeVisible()
  fireEvent.click(screen.getByText('Next'))
  view.rerender(list(['one']))
  expect(screen.getByText('one')).toBeVisible()
  expect(screen.queryByRole('navigation')).toBeNull()
})
