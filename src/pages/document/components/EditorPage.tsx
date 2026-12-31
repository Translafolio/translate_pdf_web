import { useRef } from 'react'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { useInView } from '../../../shared/hooks/useInView'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import { usePageBlocks } from '../hooks/usePageBlocks'
import styles from '../DocumentOverviewPage.styles'
import EditableBlock from './EditableBlock'

const SKELETON_LINES = 3
const SKELETON_LINE_HEIGHT = 44

export type EditorPageProps = { runId: string; page: number }

/** One translated page of text under its divider. Its blocks load once it nears the screen. */
const EditorPage = ({ runId, page }: EditorPageProps) => {
  const divider = useRef<HTMLDivElement>(null)
  const inView = useInView(divider)
  const blocks = usePageBlocks(runId, page, inView)
  const headingId = `page-${runId}-${page}`

  return (
    <section className={styles.editorPage} aria-labelledby={headingId}>
      <div ref={divider} className={styles.pageDivider}>
        <h3 id={headingId}>{OVERVIEW_COPY.pageDivider(page)}</h3>
      </div>
      <PageBody runId={runId} blocks={blocks} />
    </section>
  )
}

type PageBodyProps = { runId: string; blocks: ReturnType<typeof usePageBlocks> }

const PageBody = ({ runId, blocks }: PageBodyProps) => {
  if (blocks.isPending) {
    return (
      <div className={styles.blockSkeletons} aria-busy="true">
        {Array.from({ length: SKELETON_LINES }, (_, line) => (
          <Skeleton key={line} height={SKELETON_LINE_HEIGHT} radius="var(--chakra-radii-sm)" />
        ))}
      </div>
    )
  }
  if (blocks.error) {
    return (
      <InlineAlert
        error={blocks.error}
        tone="danger"
        title={OVERVIEW_COPY.pageFailed}
        action={<Button size="sm" onClick={() => void blocks.refetch()}>{OVERVIEW_COPY.retry}</Button>}
      >
        {errorMessage(blocks.error)}
      </InlineAlert>
    )
  }
  if (blocks.data.length === 0) return <p className={styles.muted}>{OVERVIEW_COPY.pageEmpty}</p>
  return (
    <div className={styles.blocks}>
      {blocks.data.map((block) => (
        <EditableBlock key={block.id} runId={runId} block={block} />
      ))}
    </div>
  )
}

export default EditorPage
