import { FolderPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useMoveFile } from '../../hooks/useFolderMutations'
import { useFolders } from '../../hooks/useFolders'
import { UNSORTED_FOLDER } from '../../models/folders'
import { useMoveToFolder } from '../../stores/useMoveToFolder'
import { errorMessage } from '../../utils/api/errorMessage'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import InlineAlert from '../ui/InlineAlert'
import Select from '../ui/Select'
import FolderNameDialog from './FolderNameDialog'
import styles from './folders.module.css'

const FORM_ID = 'move-to-folder'

/** Moves the document chosen in `useMoveToFolder`. Mounted once in the shell. */
const MoveToFolderDialog = () => {
  const file = useMoveToFolder((state) => state.file)
  const close = useMoveToFolder((state) => state.close)
  const { folders, loaded, error, refetch } = useFolders(file !== null)
  const move = useMoveFile()
  const [naming, setNaming] = useState(false)
  const [choice, setChoice] = useState<string | null>(null)

  const options = [
    { value: UNSORTED_FOLDER, label: FOLDER_LABELS.noFolder },
    ...folders.map((folder) => ({ value: folder.id, label: folder.name })),
  ]
  const current = file?.folder_id ?? UNSORTED_FOLDER
  // The chosen folder may have been deleted meanwhile.
  const target = options.find((option) => option.value === (choice ?? current))?.value ?? UNSORTED_FOLDER

  const choose = (folderId: string) => {
    move.reset()
    setChoice(folderId)
  }

  const finish = () => {
    move.reset()
    setChoice(null)
    close()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!file || !loaded || move.isPending) return
    if (target === current) {
      finish()
      return
    }
    move.mutate({ file, folderId: target === UNSORTED_FOLDER ? null : target }, { onSuccess: finish })
  }

  return (
    <>
      <Dialog
        size="sm"
        open={file !== null && !naming}
        // The store opens it, so Radix only ever reports that it closed.
        onOpenChange={finish}
        title={FOLDER_LABELS.moveTitle}
        description={file ? FOLDER_LABELS.moveText(file.name) : undefined}
        footer={
          <>
            <Button onClick={finish}>{FOLDER_LABELS.cancel}</Button>
            <Button type="submit" form={FORM_ID} variant="primary" disabled={!loaded} loading={move.isPending}>
              {FOLDER_LABELS.move}
            </Button>
          </>
        }
      >
        <form id={FORM_ID} className={styles.moveForm} onSubmit={submit}>
          {error ? (
            <InlineAlert
              error={error}
              tone="danger"
              title={FOLDER_LABELS.loadFailed}
              action={<Button size="sm" onClick={refetch}>{FOLDER_LABELS.retry}</Button>}
            >
              {errorMessage(error)}
            </InlineAlert>
          ) : null}
          {move.isError ? (
            <InlineAlert error={move.error} tone="danger" title={FOLDER_LABELS.moveFailed}>
              {errorMessage(move.error)}
            </InlineAlert>
          ) : null}
          <Select
            label={FOLDER_LABELS.moveLabel}
            options={options}
            value={loaded ? target : undefined}
            placeholder={error ? undefined : FOLDER_LABELS.loading}
            disabled={!loaded || move.isPending}
            onValueChange={choose}
          />
          <Button
            size="sm"
            variant="ghost"
            leadingIcon={<FolderPlus />}
            disabled={move.isPending}
            onClick={() => setNaming(true)}
          >
            {FOLDER_LABELS.newFolder}
          </Button>
        </form>
      </Dialog>
      <FolderNameDialog
        open={naming}
        folder={null}
        onClose={() => setNaming(false)}
        onCreated={(folder) => choose(folder.id)}
      />
    </>
  )
}

export default MoveToFolderDialog
