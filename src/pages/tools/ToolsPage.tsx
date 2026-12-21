import { Link } from '@tanstack/react-router'
import { Image, Languages, ScanText, Wrench } from 'lucide-react'
import PageHeader from '../../shared/components/layout/PageHeader'
import InlineAlert from '../../shared/components/ui/InlineAlert'
import { useTranslateDialog } from '../../shared/stores/useTranslateDialog'
import ToolCard from './components/ToolCard'
import { TOOLS_COPY } from './constants/toolsCopy'
import styles from './ToolsPage.module.css'

const [translate, ocr, images, pdf] = TOOLS_COPY.tools

/** The tools hub: the translate flow and the previewed tools (PLAN.md §5.7). */
const ToolsPage = () => {
  const showTranslate = useTranslateDialog((state) => state.show)
  return (
    <div className={styles.page}>
      <PageHeader title={TOOLS_COPY.title} description={TOOLS_COPY.description} />
      <InlineAlert tone="info" title={TOOLS_COPY.previewNote} />
      <ul className={styles.grid}>
        <ToolCard
          icon={<Languages />}
          {...translate}
          action={
            <button type="button" className={styles.toolAction} onClick={() => showTranslate()}>
              <span className="visually-hidden">{translate.title}</span>
            </button>
          }
        />
        <ToolCard
          icon={<ScanText />}
          {...ocr}
          action={
            <Link to="/tools/ocr" className={styles.toolAction}>
              <span className="visually-hidden">{ocr.title}</span>
            </Link>
          }
        />
        <ToolCard
          icon={<Image />}
          {...images}
          action={
            <Link to="/tools/images-to-pdf" className={styles.toolAction}>
              <span className="visually-hidden">{images.title}</span>
            </Link>
          }
        />
        <ToolCard
          icon={<Wrench />}
          {...pdf}
          action={
            <Link to="/tools/pdf" className={styles.toolAction}>
              <span className="visually-hidden">{pdf.title}</span>
            </Link>
          }
        />
      </ul>
    </div>
  )
}

export default ToolsPage
