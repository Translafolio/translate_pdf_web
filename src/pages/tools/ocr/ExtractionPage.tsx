import { useParams } from '@tanstack/react-router'
import ExtractionBody from './components/ExtractionBody'

/** One text extraction: its progress, then its text (PLAN.md §5.7). */
const ExtractionPage = () => {
  const { extractionId } = useParams({ from: '/app/tools/ocr/$extractionId' })
  return <ExtractionBody key={extractionId} extractionId={extractionId} />
}

export default ExtractionPage
