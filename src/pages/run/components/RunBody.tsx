import Skeleton from '../../../shared/components/ui/Skeleton'
import type { PdfFile, Run } from '../../../shared/models/api'
import { isApiError } from '../../../shared/utils/api/ApiError'
import RunContent from './RunContent'
import RunProblem from './RunProblem'

const SKELETON_HEIGHTS = [180, 240, 200]

/** The API answers 422 when the ID in the link isn't valid. */
const isMissing = (error: Error) => isApiError(error) && (error.status === 404 || error.status === 422)

export type RunBodyProps = {
  run: Run | null
  file: PdfFile | null
  pending: boolean
  error: Error | null
  onRetry: () => void
}

/** The run's details, or why they aren't here. */
const RunBody = ({ run, file, pending, error, onRetry }: RunBodyProps) => {
  if (run) return <RunContent key={run.id} run={run} file={file} />
  if (pending) {
    return SKELETON_HEIGHTS.map((height) => <Skeleton key={height} height={height} radius="var(--chakra-radii-lg)" />)
  }
  return <RunProblem error={error && !isMissing(error) ? error : null} onRetry={onRetry} />
}

export default RunBody
