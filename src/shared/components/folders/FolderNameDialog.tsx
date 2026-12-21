import { useId, useState, type FormEvent } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useFolders } from '../../hooks/useFolders'
import { FOLDER_NAME_MAX_LENGTH, type Folder } from '../../models/folders'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import TextField from '../ui/TextField'

export type FolderNameDialogProps = {
  open: boolean
  /** The folder to rename, or null to create one. */
  folder: Folder | null
  onClose: () => void
  onCreated?: (folder: Folder) => void
}

type FolderNameFormProps = { id: string; folder: Folder | null; onDone: (folder: Folder | null) => void }

const FolderNameForm = ({ id, folder, onDone }: FolderNameFormProps) => {
  const folders = useFolders()
  const [name, setName] = useState(folder?.name ?? '')
  const [error, setError] = useState<string | null>(null)

  const validate = (value: string) => {
    const trimmed = value.trim()
    if (trimmed === '') return FOLDER_LABELS.nameRequired
    if (trimmed.length > FOLDER_NAME_MAX_LENGTH) return FOLDER_LABELS.nameTooLong(FOLDER_NAME_MAX_LENGTH)
    if (folders.nameTaken(trimmed, folder?.id)) return FOLDER_LABELS.nameTaken
    return null
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const problem = validate(name)
    setError(problem)
    if (problem) return
    if (folder) {
      folders.rename(folder.id, name)
      onDone(null)
      return
    }
    onDone(folders.create(name))
  }

  return (
    <form id={id} onSubmit={submit} noValidate>
      <TextField
        label={FOLDER_LABELS.name}
        value={name}
        maxLength={FOLDER_NAME_MAX_LENGTH + 20}
        autoComplete="off"
        error={error ?? undefined}
        onChange={(event) => {
          setName(event.target.value)
          if (error) setError(validate(event.target.value))
        }}
      />
    </form>
  )
}

/** Names a new folder, or renames one. Names are unique, ignoring case. */
const FolderNameDialog = ({ open, folder, onClose, onCreated }: FolderNameDialogProps) => {
  const formId = useId()
  return (
    <Dialog
      size="sm"
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={folder ? FOLDER_LABELS.renameTitle : FOLDER_LABELS.createTitle}
      description={FOLDER_LABELS.localNote}
      footer={
        <>
          <Button onClick={onClose}>{FOLDER_LABELS.cancel}</Button>
          <Button type="submit" form={formId} variant="primary">
            {folder ? FOLDER_LABELS.save : FOLDER_LABELS.create}
          </Button>
        </>
      }
    >
      {open ? (
        <FolderNameForm
          key={folder?.id ?? 'new'}
          id={formId}
          folder={folder}
          onDone={(created) => {
            if (created) onCreated?.(created)
            onClose()
          }}
        />
      ) : null}
    </Dialog>
  )
}

export default FolderNameDialog
