import { ArrowDownUp, Combine, FileOutput, Minimize2, RotateCw, Scissors } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import PageHeader from '../../../shared/components/layout/PageHeader'
import Dialog from '../../../shared/components/ui/Dialog'
import DiscardDialog from '../components/DiscardDialog'
import ToolCard from '../components/ToolCard'
import { useDiscardGuard } from '../hooks/useDiscardGuard'
import toolStyles from '../ToolsPage.module.css'
import PdfToolFlow from './components/PdfToolFlow'
import { PDF_TOOLS, PDF_TOOLS_COPY } from './constants/pdfToolsCopy'
import type { PdfToolId } from './models/pdfTool'
import styles from './PdfToolsPage.module.css'

const ICONS: Record<PdfToolId, ReactNode> = {
  merge: <Combine />,
  split: <Scissors />,
  compress: <Minimize2 />,
  rotate: <RotateCw />,
  reorder: <ArrowDownUp />,
  extract: <FileOutput />,
}

/** Merge, split, compress, rotate, reorder and extract, each in a dialog (PLAN.md §5.7). */
const PdfToolsPage = () => {
  const [openId, setOpenId] = useState<PdfToolId | null>(null)
  const guard = useDiscardGuard()
  const openTool = PDF_TOOLS.find((tool) => tool.id === openId) ?? null

  const close = () => guard.leave(() => setOpenId(null))

  return (
    <div className={styles.page}>
      <PageHeader title={PDF_TOOLS_COPY.title} description={PDF_TOOLS_COPY.description} />
      <ul className={toolStyles.grid}>
        {PDF_TOOLS.map((tool) => (
          <ToolCard
            key={tool.id}
            icon={ICONS[tool.id]}
            title={tool.title}
            text={tool.text}
            action={
              <button type="button" className={toolStyles.toolAction} onClick={() => setOpenId(tool.id)}>
                <span className="visually-hidden">{tool.title}</span>
              </button>
            }
          />
        ))}
      </ul>
      <Dialog
        open={openTool !== null}
        onOpenChange={(open) => {
          if (!open) close()
        }}
        title={openTool?.title ?? ''}
        description={openTool?.text}
      >
        {openTool ? <PdfToolFlow key={openTool.id} tool={openTool} guard={guard} onClose={close} /> : null}
      </Dialog>
      <DiscardDialog guard={guard} />
    </div>
  )
}

export default PdfToolsPage
