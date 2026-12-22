import { useSearch } from '@tanstack/react-router'
import PageHeader from '../../shared/components/layout/PageHeader'
import { TRANSLATE_LABELS } from '../../shared/constants/translateLabels'
import StoredTranslate from './components/StoredTranslate'
import TranslateCard from './components/TranslateCard'
import styles from './TranslatePage.module.css'

/** Starts a translation of a new PDF, or of the document in `?file` (PLAN.md §5.2). */
const TranslatePage = () => {
  const { file } = useSearch({ from: '/app/translate' })
  return (
    <div className={styles.page}>
      <PageHeader title={TRANSLATE_LABELS.title} description={TRANSLATE_LABELS.description} />
      {file ? <StoredTranslate key={file} fileId={file} /> : <TranslateCard stored={null} />}
    </div>
  )
}

export default TranslatePage
