import { Cpu } from 'lucide-react'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { useLlmSettings } from '../../../shared/hooks/useTranslateReferenceData'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { MODELS_COPY } from '../constants/modelsCopy'
import type { useLlmCredentials } from '../../../shared/hooks/useLlmCredentials'
import styles from '../ModelsPage.styles'
import ModelRoutingForm from './ModelRoutingForm'

export type RoutingSectionProps = { credentials: ReturnType<typeof useLlmCredentials> }

type RoutingBodyProps = RoutingSectionProps & { settings: ReturnType<typeof useLlmSettings> }

const RoutingBody = ({ credentials, settings }: RoutingBodyProps) => {
  if (settings.isPending || credentials.isPending) return <Skeleton height={320} radius="var(--chakra-radii-lg)" />
  if (settings.isError) {
    return (
      <InlineAlert
        error={settings.error}
        tone="danger"
        title={MODELS_COPY.routingFailed}
        action={<Button size="sm" onClick={() => void settings.refetch()}>{MODELS_COPY.retry}</Button>}
      >
        {errorMessage(settings.error)}
      </InlineAlert>
    )
  }
  // The credentials section shows its own error.
  if (credentials.isError) return null
  if (credentials.data.length === 0) {
    return <EmptyState icon={<Cpu />} title={MODELS_COPY.routingNone} description={MODELS_COPY.routingNeedsCredential} />
  }
  return (
    <>
      {settings.data === null ? (
        <InlineAlert tone="warning" title={MODELS_COPY.routingNone}>
          {MODELS_COPY.routingNoneText}
        </InlineAlert>
      ) : null}
      <ModelRoutingForm settings={settings.data} credentials={credentials.data} />
    </>
  )
}

/** Which model each step uses, or the callout to choose one first. */
const RoutingSection = ({ credentials }: RoutingSectionProps) => {
  const settings = useLlmSettings()
  return (
    <section id="routing" className={styles.section} aria-labelledby="routing-title">
      <header className={styles.sectionHeader}>
        <div>
          <h2 id="routing-title">{MODELS_COPY.routing}</h2>
          <p className={styles.muted}>{MODELS_COPY.routingText}</p>
        </div>
      </header>
      <RoutingBody credentials={credentials} settings={settings} />
    </section>
  )
}

export default RoutingSection
