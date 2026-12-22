import PageHeader from '../../../shared/components/layout/PageHeader'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import GlossaryBrowser from './components/GlossaryBrowser'
import SeriesForm from './components/SeriesForm'
import TermForm from './components/TermForm'
import { GLOSSARY_COPY } from './constants/glossaryCopy'
import styles from './GlossarySettingsPage.module.css'

/** The server's shared series and glossary terms, and forms to add more (PLAN.md §5.6). */
const GlossarySettingsPage = () => (
  <div className={styles.page}>
    <PageHeader title={GLOSSARY_COPY.title} description={GLOSSARY_COPY.description} />
    <InlineAlert tone="info" title={GLOSSARY_COPY.sharedTitle}>
      {GLOSSARY_COPY.sharedNote}
    </InlineAlert>
    <GlossaryBrowser />
    <div className={styles.columns}>
      <SeriesForm />
      <TermForm />
    </div>
  </div>
)

export default GlossarySettingsPage
