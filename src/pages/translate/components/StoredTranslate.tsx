import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { TRANSLATE_LABELS } from '../../../shared/constants/translateLabels'
import { useFile } from '../../../shared/hooks/useFiles'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import TranslateCard from './TranslateCard'

const SKELETON_HEIGHT = 480

/** The form for a document of the account, once it is loaded. */
const StoredTranslate = ({ fileId }: { fileId: string }) => {
  const file = useFile(fileId)
  if (file.data) return <TranslateCard stored={file.data} />
  if (file.isPending) return <Skeleton height={SKELETON_HEIGHT} radius="var(--chakra-radii-md)" />
  return (
    <>
      <InlineAlert
        error={file.error}
        tone="danger"
        title={TRANSLATE_LABELS.documentFailed}
        action={
          <Button size="sm" onClick={() => void file.refetch()}>
            {TRANSLATE_LABELS.retry}
          </Button>
        }
      >
        {errorMessage(file.error)}
      </InlineAlert>
      <TranslateCard stored={null} />
    </>
  )
}

export default StoredTranslate
