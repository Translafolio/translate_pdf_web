import { Download, FileDown, Languages } from 'lucide-react'
import IconButton from '../../../shared/components/ui/IconButton'
import Menu, { type MenuItem } from '../../../shared/components/ui/Menu'
import type { PdfFile, Run } from '../../../shared/models/api'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'

export type DownloadMenuProps = {
  file: PdfFile
  run: Run | null
  onOriginal: (file: PdfFile) => void
  onTranslation: (file: PdfFile, run: Run) => void
}

/** `[⤓ ▾]`: the original, and the translation being shown. */
const DownloadMenu = ({ file, run, onOriginal, onTranslation }: DownloadMenuProps) => {
  const items: MenuItem[] = [{ id: 'original', label: WORKSPACE_COPY.downloadOriginal, icon: <FileDown />, onSelect: () => onOriginal(file) }]
  if (run) {
    items.push({
      id: 'translated',
      label: WORKSPACE_COPY.downloadTranslated,
      icon: <Languages />,
      onSelect: () => onTranslation(file, run),
    })
  }
  return (
    <Menu
      align="end"
      items={items}
      trigger={<IconButton size="sm" variant="ghost" label={WORKSPACE_COPY.download} icon={<Download />} />}
    />
  )
}

export default DownloadMenu
