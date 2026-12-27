import { Link } from '@tanstack/react-router'
import { buttonClasses } from '../../../../shared/components/ui/buttonClasses'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import { isApiError } from '../../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { isSettingsProblem } from '../../../../shared/utils/api/isSettingsProblem'
import { OCR_COPY } from '../constants/ocrCopy'
import type { StartFailure } from '../hooks/useStartExtraction'

const RecoveryLink = ({ error }: { error: unknown }) => {
  if (isSettingsProblem(error)) {
    return (
      <Link to="/models" className={buttonClasses({ size: 'sm' })}>
        {OCR_COPY.openModels}
      </Link>
    )
  }
  if (isApiError(error) && error.code === 'storage_full') {
    return (
      <Link to="/storage" className={buttonClasses({ size: 'sm' })}>
        {OCR_COPY.openStorage}
      </Link>
    )
  }
  return null
}

/** Why the file couldn't be stored or read, and where to fix it. */
const StartFailureAlert = ({ failure }: { failure: StartFailure }) => (
  <InlineAlert
    error={failure.error}
    tone="danger"
    title={OCR_COPY.startFailed}
    failedAction={OCR_COPY.submit}
    reportMessage={errorMessage(failure.error)}
    action={<RecoveryLink error={failure.error} />}
  >
    <p>{errorMessage(failure.error)}</p>
    {failure.stored ? <p>{OCR_COPY.storedAnyway}</p> : null}
  </InlineAlert>
)

export default StartFailureAlert
