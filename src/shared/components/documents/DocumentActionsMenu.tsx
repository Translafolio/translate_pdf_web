import { useNavigate } from '@tanstack/react-router'
import { Download, FileDown, FileText, FolderInput, Languages, MoreHorizontal, Trash2 } from 'lucide-react'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import type { PdfFile, Run } from '../../models/api'
import { useMoveToFolder } from '../../stores/useMoveToFolder'
import { useTranslateDialog } from '../../stores/useTranslateDialog'
import { hasResult } from '../../utils/runs/documentStatus'
import IconButton from '../ui/IconButton'
import Menu, { type MenuItem } from '../ui/Menu'

export type DocumentActionsMenuProps = {
  file: PdfFile
  run: Run | null
  onDownloadOriginal: (file: PdfFile) => void
  onDownloadTranslation: (file: PdfFile, run: Run) => void
  onDelete: (file: PdfFile) => void
}

/** Open, Translate, downloads and Delete for one file (PLAN.md §5.1). */
const DocumentActionsMenu = ({
  file,
  run,
  onDownloadOriginal,
  onDownloadTranslation,
  onDelete,
}: DocumentActionsMenuProps) => {
  const navigate = useNavigate()
  const showTranslate = useTranslateDialog((state) => state.show)
  const showMove = useMoveToFolder((state) => state.show)

  const items: MenuItem[] = [
    {
      id: 'open',
      label: DOCUMENT_LABELS.open,
      icon: <FileText />,
      onSelect: () => navigate({ to: '/documents/$fileId', params: { fileId: file.id } }),
    },
    {
      id: 'translate',
      label: DOCUMENT_LABELS.translate,
      icon: <Languages />,
      onSelect: () => showTranslate({ kind: 'stored', file }),
    },
    {
      id: 'move',
      label: FOLDER_LABELS.moveAction,
      icon: <FolderInput />,
      onSelect: () => showMove(file),
    },
    {
      id: 'download-original',
      label: DOCUMENT_LABELS.downloadOriginal,
      icon: <FileDown />,
      separatorBefore: true,
      onSelect: () => onDownloadOriginal(file),
    },
    {
      id: 'download-translation',
      label: DOCUMENT_LABELS.downloadTranslation,
      icon: <Download />,
      disabled: !hasResult(run),
      onSelect: () => {
        if (run) onDownloadTranslation(file, run)
      },
    },
    {
      id: 'delete',
      label: DOCUMENT_LABELS.delete,
      icon: <Trash2 />,
      tone: 'danger',
      separatorBefore: true,
      onSelect: () => onDelete(file),
    },
  ]

  return (
    <Menu
      items={items}
      trigger={
        <IconButton label={DOCUMENT_LABELS.actionsFor(file.name)} variant="ghost" size="sm" icon={<MoreHorizontal />} />
      }
    />
  )
}

export default DocumentActionsMenu
