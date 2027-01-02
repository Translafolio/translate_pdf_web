import { useState, type ReactNode } from 'react'
import { css } from '../../../styles/css'
import Button from './Button'

type Props<T> = {
  items: T[]
  size?: number
  hasMore?: boolean
  loadMore?: () => void
  loading?: boolean
  label: string
  children: (items: T[]) => ReactNode
}

const PagedList = <T,>({ items, size = 10, hasMore, loadMore, loading, label, children }: Props<T>) => {
  const [requested, setPage] = useState(0)
  const pages = Math.ceil(items.length / size)
  const page = Math.min(requested, Math.max(0, pages - 1))
  const last = page + 1 === pages
  const advance = () => {
    if (last) loadMore?.()
    setPage(page + 1)
  }
  return (
    <>
      {children(items.slice(page * size, (page + 1) * size))}
      {(pages > 1 || hasMore) && (
        <nav
          aria-label={label}
          className={css({
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '2',
            flexWrap: 'wrap',
            py: '2',
            fontSize: 'sm',
          })}
        >
          <Button size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span aria-live="polite">{hasMore ? `Page ${page + 1}` : `${page + 1} / ${pages}`}</span>
          <Button size="sm" disabled={last && !hasMore} loading={loading} onClick={advance}>
            Next
          </Button>
        </nav>
      )}
    </>
  )
}
export default PagedList
