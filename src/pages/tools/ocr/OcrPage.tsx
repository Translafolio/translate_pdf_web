import { useSearch } from '@tanstack/react-router'
import PageHeader from '../../../shared/components/layout/PageHeader'
import Card from '../../../shared/components/ui/Card'
import ExtractForm from './components/ExtractForm'
import RecentExtractions from './components/RecentExtractions'
import StoredExtract from './components/StoredExtract'
import { OCR_COPY } from './constants/ocrCopy'
import styles from './OcrPage.module.css'

/** Starts reading a new file, or the document in `?file`, and lists what was read before (PLAN.md §5.7). */
const OcrPage = () => {
  const { file } = useSearch({ from: '/app/tools/ocr' })
  return (
    <div className={styles.page}>
      <PageHeader title={OCR_COPY.title} description={OCR_COPY.description} />
      <div className={styles.layout}>
        <Card className={styles.card}>
          {file ? <StoredExtract key={file} fileId={file} /> : <ExtractForm stored={null} />}
        </Card>
        <RecentExtractions />
      </div>
    </div>
  )
}

export default OcrPage
