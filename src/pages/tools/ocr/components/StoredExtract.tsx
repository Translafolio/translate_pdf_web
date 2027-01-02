import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../../shared/components/ui/Skeleton'
import { TRANSLATE_LABELS } from '../../../../shared/constants/translateLabels'
import { useFile } from '../../../../shared/hooks/useFiles'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { OCR_COPY } from '../constants/ocrCopy'
import ExtractForm from './ExtractForm'

const SKELETON_HEIGHT = 560

/** The form with a document of the account chosen, once it is loaded. */
const StoredExtract = ({ fileId }: { fileId: string }) => {
  const file = useFile(fileId)
  if (file.data) return <ExtractForm stored={file.data} />
  if (file.isPending) return <Skeleton height={SKELETON_HEIGHT} radius="var(--chakra-radii-md)" />
  return (
    <>
      <InlineAlert
        error={file.error}
        tone="danger"
        title={TRANSLATE_LABELS.documentFailed}
        action={
          <Button size="sm" onClick={() => void file.refetch()}>
            {OCR_COPY.retry}
          </Button>
        }
      >
        {errorMessage(file.error)}
      </InlineAlert>
      <ExtractForm stored={null} />
    </>
  )
}

export default StoredExtract
