import type { Run } from '../../models/api'
import { documentStatus } from '../../utils/runs/documentStatus'
import StatusChip, { type StatusChipProps } from './StatusChip'

export type DocumentStatusChipProps = Omit<StatusChipProps, 'status'> & {
  /** The file's latest run; null when it was never translated. */
  run: Run | null | undefined
}

/** A file's status from its latest run, with a mini bar while work runs (PLAN.md §6.1). */
const DocumentStatusChip = ({ run, ...rest }: DocumentStatusChipProps) => (
  <StatusChip status={documentStatus(run)} {...rest} />
)

export default DocumentStatusChip
