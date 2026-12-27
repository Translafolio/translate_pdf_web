import { useId, useRef, useState, type FormEvent } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { PROBLEM_MESSAGES } from '../../constants/problemMessages'
import { useSaveFolder } from '../../hooks/useFolderMutations'
import type { Folder } from '../../models/api'
import { FOLDER_NAME_MAX_LENGTH } from '../../models/folders'
import { isApiError } from '../../utils/api/ApiError'
import { errorMessage } from '../../utils/api/errorMessage'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import InlineAlert from '../ui/InlineAlert'
import TextField from '../ui/TextField'
import styles from './folders.module.css'

export type FolderNameDialogProps = {
  open: boolean
  /** The folder to rename, or null to create one. */
  folder: Folder | null
  onClose: () => void
  onCreated?: (folder: Folder) => void
}

const validate = (name: string) => {
  if (name === '') return FOLDER_LABELS.nameRequired
  if (Array.from(name).length > FOLDER_NAME_MAX_LENGTH) return FOLDER_LABELS.nameTooLong(FOLDER_NAME_MAX_LENGTH)
  return null
}

/** What the API found wrong with the name itself, to show next to the field. */
const nameProblem = (error: Error | null) => {
  if (!isApiError(error)) return null
  if (error.code === 'folder_name_taken') return PROBLEM_MESSAGES.folder_name_taken
  return error.code === 'invalid_request' ? FOLDER_LABELS.nameInvalid : null
}

type FolderNameFormProps = {
  id: string
  folder: Folder | null
  save: ReturnType<typeof useSaveFolder>
  onSaved: (folder: Folder) => void
}

const FolderNameForm = ({ id, folder, save, onSaved }: FolderNameFormProps) => {
  const input = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(folder?.name ?? '')
  const [invalid, setInvalid] = useState<string | null>(null)
  const refused = nameProblem(save.error)
  const focusName = () => input.current?.focus()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending) return
    const trimmed = name.trim()
    const problem = validate(trimmed)
    setInvalid(problem)
    if (problem) {
      focusName()
      return
    }
    save.mutate({ id: folder?.id ?? null, name: trimmed }, { onSuccess: onSaved, onError: focusName })
  }

  return (
    <form id={id} className={styles.nameForm} onSubmit={submit} noValidate>
      {save.isError && !refused ? (
        <InlineAlert error={save.error} tone="danger" title={folder ? FOLDER_LABELS.renameFailed : FOLDER_LABELS.createFailed}>
          {errorMessage(save.error)}
        </InlineAlert>
      ) : null}
      <TextField
        ref={input}
        label={FOLDER_LABELS.name}
        value={name}
        maxLength={FOLDER_NAME_MAX_LENGTH + 20}
        autoComplete="off"
        readOnly={save.isPending}
        error={invalid ?? refused ?? undefined}
        onChange={(event) => {
          setName(event.target.value)
          if (invalid) setInvalid(validate(event.target.value.trim()))
          if (save.isError) save.reset()
        }}
      />
    </form>
  )
}

/** Names a new folder, or renames one. Names are unique, ignoring case. */
const FolderNameDialog = ({ open, folder, onClose, onCreated }: FolderNameDialogProps) => {
  const formId = useId()
  const save = useSaveFolder()

  const close = () => {
    save.reset()
    onClose()
  }

  const finish = (saved: Folder) => {
    close()
    if (!folder) onCreated?.(saved)
  }

  return (
    <Dialog
      size="sm"
      open={open}
      // `open` is controlled, so Radix only ever reports that it closed.
      onOpenChange={close}
      title={folder ? FOLDER_LABELS.renameTitle : FOLDER_LABELS.createTitle}
      footer={
        <>
          <Button onClick={close}>{FOLDER_LABELS.cancel}</Button>
          <Button type="submit" form={formId} variant="primary" loading={save.isPending}>
            {folder ? FOLDER_LABELS.save : FOLDER_LABELS.create}
          </Button>
        </>
      }
    >
      {open ? (
        <FolderNameForm key={folder?.id ?? 'new'} id={formId} folder={folder} save={save} onSaved={finish} />
      ) : null}
    </Dialog>
  )
}

export default FolderNameDialog
