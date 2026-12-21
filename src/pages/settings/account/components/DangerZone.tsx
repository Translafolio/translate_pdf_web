import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../shared/components/ui/Button'
import { ACCOUNT_COPY } from '../constants/accountCopy'
import styles from '../AccountSettingsPage.module.css'
import DeleteAccountDialog from './DeleteAccountDialog'

/** Deleting the account, behind a password confirmation. */
const DangerZone = () => {
  const [open, setOpen] = useState(false)
  return (
    <section className={styles.danger} aria-labelledby="danger-title">
      <h2 id="danger-title">{ACCOUNT_COPY.danger}</h2>
      <div className={styles.row}>
        <p className={styles.muted}>{ACCOUNT_COPY.deleteText}</p>
        <Button variant="danger" leadingIcon={<Trash2 />} onClick={() => setOpen(true)}>
          {ACCOUNT_COPY.deleteButton}
        </Button>
      </div>
      <DeleteAccountDialog open={open} onClose={() => setOpen(false)} />
    </section>
  )
}

export default DangerZone
