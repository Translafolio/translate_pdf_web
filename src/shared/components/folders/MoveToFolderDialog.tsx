import { FolderPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useMoveFile } from '../../hooks/useFolderMutations'
import type { PdfFile } from '../../models/api'
import { useFolders } from '../../hooks/useFolders'
import { UNSORTED_FOLDER } from '../../models/folders'
import { useMoveToFolder } from '../../stores/useMoveToFolder'
import { errorMessage } from '../../utils/api/errorMessage'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import InlineAlert from '../ui/InlineAlert'
import Select from '../ui/Select'
import FolderNameDialog from './FolderNameDialog'
import styles from './folders.styles'

const FORM_ID = 'move-to-folder'
type MoveFiles = ReturnType<typeof useMoveFile>['mutateAsync']

const currentFolder = (files: PdfFile[]): string | undefined => {
  const first = files[0]
  if (!first || !files.every((candidate) => candidate.folder_id === first.folder_id)) return undefined
  return first.folder_id ?? UNSORTED_FOLDER
}

const folderChoice = (options: { value: string }[], choice: string | null | undefined, current: string | undefined) => {
  const requested = choice ?? current
  if (requested === undefined) return undefined
  return options.find((option) => option.value === requested)?.value ?? UNSORTED_FOLDER
}

const moveFilesSequentially = (files: PdfFile[], folderId: string | null, moveFile: MoveFiles) =>
  files
    .filter((candidate) => candidate.folder_id !== folderId)
    .reduce(
      (pending, candidate) =>
        pending.then(() =>
          moveFile({ fileId: candidate.id, previousFolderId: candidate.folder_id, folderId }).then(() => undefined),
        ),
      Promise.resolve(),
    )

/** Moves the document chosen in `useMoveToFolder`. Mounted once in the shell. */
const MoveToFolderDialog = () => {
  const file = useMoveToFolder((state) => state.file)
  const files = useMoveToFolder((state) => state.files)
  const close = useMoveToFolder((state) => state.close)
  const { folders, loaded, error, refetch } = useFolders(files.length > 0)
  const move = useMoveFile()
  const [naming, setNaming] = useState(false)
  const [choice, setChoice] = useState<string | null>(null)

  const options = [
    { value: UNSORTED_FOLDER, label: FOLDER_LABELS.noFolder },
    ...folders.map((folder) => ({ value: folder.id, label: folder.name })),
  ]
  const current = currentFolder(files)
  // The chosen folder may have been deleted meanwhile.
  const target = folderChoice(options, choice, current)

  const choose = (folderId: string) => {
    move.reset()
    setChoice(folderId)
  }

  const finish = () => {
    move.reset()
    setChoice(null)
    close()
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (files.length === 0 || target === undefined || !loaded || move.isPending) return
    const folderId = target === UNSORTED_FOLDER ? null : target
    if (files.every((candidate) => candidate.folder_id === folderId)) {
      finish()
      return
    }
    move.reset()
    try {
      await moveFilesSequentially(files, folderId, move.mutateAsync)
    } catch {
      return
    }
    finish()
  }

  return (
    <>
      <Dialog
        size="sm"
        open={files.length > 0 && !naming}
        // The store opens it, so Radix only ever reports that it closed.
        onOpenChange={finish}
        title={FOLDER_LABELS.moveTitle}
        description={
          file
            ? FOLDER_LABELS.moveText(file.name)
            : files.length > 1
              ? FOLDER_LABELS.moveManyText(files.length)
              : undefined
        }
        footer={
          <>
            <Button onClick={finish}>{FOLDER_LABELS.cancel}</Button>
            <Button
              type="submit"
              form={FORM_ID}
              variant="primary"
              disabled={!loaded || target === undefined}
              loading={move.isPending}
            >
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
              action={
                <Button size="sm" onClick={refetch}>
                  {FOLDER_LABELS.retry}
                </Button>
              }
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
            placeholder={error ? undefined : loaded ? FOLDER_LABELS.chooseFolder : FOLDER_LABELS.loading}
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
