import { FolderPlus } from 'lucide-react'
import { useState } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useFolders } from '../../hooks/useFolders'
import { UNSORTED_FOLDER, type Folder } from '../../models/folders'
import type { PdfFile } from '../../models/api'
import { useMoveToFolder } from '../../stores/useMoveToFolder'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import Select from '../ui/Select'
import FolderNameDialog from './FolderNameDialog'
import styles from './folders.module.css'

type MoveFormProps = { file: PdfFile; onDone: () => void; onNewFolder: () => void; created: Folder | null }

const MoveForm = ({ file, onDone, onNewFolder, created }: MoveFormProps) => {
  const folders = useFolders()
  const [choice, setChoice] = useState<string | null>(null)
  const target = choice ?? created?.id ?? folders.folderOf(file.id)?.id ?? UNSORTED_FOLDER
  const options = [
    { value: UNSORTED_FOLDER, label: FOLDER_LABELS.noFolder },
    ...folders.folders.map((folder) => ({ value: folder.id, label: folder.name })),
  ]

  return (
    <form
      id="move-to-folder"
      className={styles.moveForm}
      onSubmit={(event) => {
        event.preventDefault()
        folders.move(file.id, target)
        onDone()
      }}
    >
      <Select label={FOLDER_LABELS.moveLabel} options={options} value={target} onValueChange={setChoice} />
      <Button size="sm" variant="ghost" leadingIcon={<FolderPlus />} onClick={onNewFolder}>
        {FOLDER_LABELS.newFolder}
      </Button>
    </form>
  )
}

/** Moves the document chosen in `useMoveToFolder`. Mounted once in the shell. */
const MoveToFolderDialog = () => {
  const file = useMoveToFolder((state) => state.file)
  const close = useMoveToFolder((state) => state.close)
  const [naming, setNaming] = useState(false)
  const [created, setCreated] = useState<Folder | null>(null)

  const finish = () => {
    setCreated(null)
    close()
  }

  return (
    <>
      <Dialog
        size="sm"
        open={file !== null && !naming}
        onOpenChange={(open) => {
          if (!open) finish()
        }}
        title={FOLDER_LABELS.moveTitle}
        description={file ? FOLDER_LABELS.moveText(file.name) : undefined}
        footer={
          <>
            <Button onClick={finish}>{FOLDER_LABELS.cancel}</Button>
            <Button type="submit" form="move-to-folder" variant="primary">
              {FOLDER_LABELS.move}
            </Button>
          </>
        }
      >
        {file ? (
          <MoveForm
            key={`${file.id}:${created?.id ?? ''}`}
            file={file}
            created={created}
            onDone={finish}
            onNewFolder={() => setNaming(true)}
          />
        ) : null}
      </Dialog>
      <FolderNameDialog open={naming} folder={null} onClose={() => setNaming(false)} onCreated={setCreated} />
    </>
  )
}

export default MoveToFolderDialog
