import PageHeader from '../../../shared/components/layout/PageHeader'
import CredentialsSection from './components/CredentialsSection'
import RoutingSection from './components/RoutingSection'
import { MODELS_COPY } from './constants/modelsCopy'
import { useLlmCredentials } from '../../../shared/hooks/useLlmCredentials'
import styles from './ModelsSettingsPage.module.css'

/** Credentials and model routing (PLAN.md §5.6). */
const ModelsSettingsPage = () => {
  const credentials = useLlmCredentials()
  return (
    <div className={styles.page}>
      <PageHeader title={MODELS_COPY.title} description={MODELS_COPY.description} />
      <CredentialsSection credentials={credentials} />
      <RoutingSection credentials={credentials} />
    </div>
  )
}

export default ModelsSettingsPage
