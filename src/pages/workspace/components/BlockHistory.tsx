import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { css } from '../../../styles/css'
import Button from '../../../shared/components/ui/Button'
import PagedList from '../../../shared/components/ui/PagedList'
import type { TextBlock } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'
import { formatDateTime } from '../../../shared/utils/format'

type Props = { runId: string; block: TextBlock; locked: boolean; restore: (value: string) => void; revert: () => void }

const BlockHistory = ({ runId, block, locked, restore, revert }: Props) => {
  const [open, setOpen] = useState(false)
  const history = useQuery({
    queryKey: queryKeys.blockHistory(runId, block.page, block.id),
    queryFn: ({ signal }) =>
      unwrap(
        apiClient.GET('/runs/{run_id}/pages/{page}/blocks/{block_id}/history', {
          params: { path: { run_id: runId, page: block.page, block_id: block.id } },
          signal,
        }),
      ),
    enabled: open,
  })
  return (
    <div>
      <Button size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
        Edit history
      </Button>
      {open &&
        (history.isPending ? (
          <p role="status">Loading earlier edits…</p>
        ) : history.isError ? (
          <Button size="sm" onClick={() => void history.refetch()}>
            Retry edit history
          </Button>
        ) : history.data.length === 0 ? (
          <p>No earlier versions of this passage.</p>
        ) : (
          <PagedList label="Earlier edits" items={history.data} size={3}>
            {(items) => (
              <ol className={css({ display: 'grid', gap: '2', mt: '2' })}>
                {items.map((item) => (
                  <li
                    key={item.replaced_at}
                    className={css({ bg: 'bg.subtle', p: '3', rounded: 'md', fontSize: 'sm' })}
                  >
                    <time dateTime={item.replaced_at}>Replaced {formatDateTime(item.replaced_at)}</time>
                    <p dir="auto" className={css({ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', my: '2' })}>
                      {item.translated_text}
                    </p>
                    <Button
                      size="sm"
                      disabled={locked}
                      onClick={() => {
                        // Only machine output can fall outside the API's edit limits.
                        const text = item.translated_text
                        if (!text.trim() || Array.from(text).length > 10_000) revert()
                        else restore(text)
                        setOpen(false)
                      }}
                    >
                      Restore this text
                    </Button>
                  </li>
                ))}
              </ol>
            )}
          </PagedList>
        ))}
    </div>
  )
}
export default BlockHistory
