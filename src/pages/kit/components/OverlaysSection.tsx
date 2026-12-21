import { ArrowLeftRight, ArrowRight, Download, Ellipsis, FileText, Files, FolderInput, Languages, PanelRight, Trash2 } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../shared/components/ui/Button'
import Dialog from '../../../shared/components/ui/Dialog'
import Drawer from '../../../shared/components/ui/Drawer'
import IconButton from '../../../shared/components/ui/IconButton'
import Menu from '../../../shared/components/ui/Menu'
import Popover from '../../../shared/components/ui/Popover'
import Select from '../../../shared/components/ui/Select'
import TextField from '../../../shared/components/ui/TextField'
import { LANGUAGE_OPTIONS } from '../models/kitSamples'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const TITLE = 'Overlays'

const noop = () => {}

const ROW_MENU = [
  { id: 'open', label: 'Open', icon: <FileText />, onSelect: noop },
  { id: 'translate', label: 'Translate', icon: <Languages />, onSelect: noop },
  { id: 'download', label: 'Download original', icon: <Download />, onSelect: noop },
  { id: 'move', label: 'Move to folder', icon: <FolderInput />, onSelect: noop },
  { id: 'delete', label: 'Delete', icon: <Trash2 />, onSelect: noop, tone: 'danger' as const, separatorBefore: true },
]

const OverlaysSection = () => {
  const [source, setSource] = useState('eng')
  const [target, setTarget] = useState('kor')

  return (
    <KitSection title={TITLE}>
      <div className={styles.row}>
        <Dialog
          title="Delete this file?"
          description="Its runs and translated PDFs are removed too. This can't be undone."
          size="sm"
          trigger={<Button variant="danger">Open dialog</Button>}
          footer={
            <>
              <Button variant="ghost">Keep it</Button>
              <Button variant="primary">Delete file</Button>
            </>
          }
        >
          <TextField label="Type the file name to confirm" placeholder="One Piece 1044.pdf" />
        </Dialog>
        <Drawer
          title="Translation"
          description="Live progress of the latest run."
          trigger={<Button leadingIcon={<PanelRight />}>Open drawer</Button>}
        >
          <p>Side panels move into drawers on narrow screens.</p>
        </Drawer>
        <Menu trigger={<IconButton label="Row actions" variant="ghost" icon={<Ellipsis />} />} items={ROW_MENU} />
      </div>
      <div className={styles.row}>
      <Popover
        label="Translate"
        align="start"
        trigger={
          <Button variant="primary" leadingIcon={<Languages />}>
            Translate
          </Button>
        }
      >
        <div className={styles.languagePair}>
          <Select label="From" options={LANGUAGE_OPTIONS} value={source} onValueChange={setSource} />
          <IconButton
            variant="ghost"
            label="Swap languages"
            icon={<ArrowLeftRight />}
            onClick={() => {
              setSource(target)
              setTarget(source)
            }}
          />
          <Select label="To" options={LANGUAGE_OPTIONS} value={target} onValueChange={setTarget} />
        </div>
        <button type="button" className={styles.popoverAction}>
          <Files aria-hidden="true" />
          Translate entire document
        </button>
        <button type="button" className={styles.popoverAction}>
          <FileText aria-hidden="true" />
          Translate current page
        </button>
        <Button variant="ghost" size="sm" trailingIcon={<ArrowRight />}>
          More options
        </Button>
      </Popover>
      </div>
    </KitSection>
  )
}

export default OverlaysSection
