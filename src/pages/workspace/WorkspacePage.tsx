import { useParams } from '@tanstack/react-router'
import Skeleton from '../../shared/components/ui/Skeleton'
import { useFile } from '../../shared/hooks/useFiles'
import Workspace from './components/Workspace'
import WorkspaceProblem from './components/WorkspaceProblem'
import styles from './WorkspacePage.styles'

/** The PDF viewer with thumbnails, views, translate actions and the run panel (PLAN.md §5.4). */
const WorkspacePage = () => {
  const { fileId } = useParams({ from: '/app/documents/$fileId/view' })
  const fileQuery = useFile(fileId)

  if (fileQuery.error) return <WorkspaceProblem error={fileQuery.error} onRetry={() => void fileQuery.refetch()} />
  if (!fileQuery.data) {
    return (
      <div className={styles.workspace} aria-busy="true">
        <Skeleton height={52} radius="var(--chakra-radii-full)" />
        <Skeleton height="100%" radius="var(--chakra-radii-lg)" />
      </div>
    )
  }
  return <Workspace file={fileQuery.data} />
}

export default WorkspacePage
