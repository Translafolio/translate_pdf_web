import { KeyRound, MonitorX } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { ACCOUNT_COPY } from '../constants/accountCopy'
import { useSignOutEverywhere } from '../hooks/useSignOutEverywhere'
import styles from '../AccountSettingsPage.module.css'
import ChangePasswordDialog from './ChangePasswordDialog'

/** Changing the password, and ending every session of the account. */
const SecurityCard = () => {
  const [open, setOpen] = useState(false)
  const [isChanged, setIsChanged] = useState(false)
  const signOutEverywhere = useSignOutEverywhere()

  const openDialog = () => {
    setIsChanged(false)
    setOpen(true)
  }

  return (
    <section className={styles.card} aria-labelledby="security-title">
      <h2 id="security-title">{ACCOUNT_COPY.security}</h2>
      {isChanged ? <InlineAlert tone="success" title={ACCOUNT_COPY.passwordChanged} /> : null}
      {signOutEverywhere.isError ? (
        <InlineAlert error={signOutEverywhere.error} tone="danger" title={ACCOUNT_COPY.everywhereFailed}>
          {errorMessage(signOutEverywhere.error)}
        </InlineAlert>
      ) : null}
      <div className={styles.row}>
        <p className={styles.muted}>{ACCOUNT_COPY.passwordText}</p>
        <Button leadingIcon={<KeyRound />} onClick={openDialog}>
          {ACCOUNT_COPY.passwordButton}
        </Button>
      </div>
      <div className={styles.row}>
        <p className={styles.muted}>{ACCOUNT_COPY.everywhereText}</p>
        <Button
          leadingIcon={<MonitorX />}
          loading={signOutEverywhere.isPending}
          onClick={() => signOutEverywhere.mutate()}
        >
          {ACCOUNT_COPY.everywhereButton}
        </Button>
      </div>
      <ChangePasswordDialog open={open} onClose={() => setOpen(false)} onChanged={() => setIsChanged(true)} />
    </section>
  )
}

export default SecurityCard
