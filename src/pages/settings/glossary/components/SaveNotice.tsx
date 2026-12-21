import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { GLOSSARY_COPY } from '../constants/glossaryCopy'

export type SaveNoticeProps = {
  /** What was saved, shown after success. */
  saved: string | null
  error: unknown
}

/** The result of the last save, announced to screen readers by InlineAlert. */
const SaveNotice = ({ saved, error }: SaveNoticeProps) => {
  if (error) {
    return (
      <InlineAlert tone="danger" title={GLOSSARY_COPY.saveFailed}>
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  if (saved) return <InlineAlert tone="success" title={saved} />
  return null
}

export default SaveNotice
