import { LogOut } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import LetterAvatar from '../../../../shared/components/ui/LetterAvatar'
import Skeleton from '../../../../shared/components/ui/Skeleton'
import { useCurrentUser } from '../../../../shared/hooks/useCurrentUser'
import { useSignOut } from '../../../../shared/hooks/useSignOut'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { formatDate } from '../../../../shared/utils/format'
import { ACCOUNT_COPY } from '../constants/accountCopy'
import styles from '../AccountSettingsPage.styles'

/** Username, email, when the account was made, and sign out. */
const ProfileCard = () => {
  const user = useCurrentUser()
  const signOut = useSignOut()

  if (user.isPending) return <Skeleton height={160} radius="var(--chakra-radii-lg)" />
  if (user.isError) {
    return (
      <InlineAlert
        error={user.error}
        tone="danger"
        title={ACCOUNT_COPY.profileFailed}
        action={<Button size="sm" onClick={() => void user.refetch()}>{ACCOUNT_COPY.retry}</Button>}
      >
        {errorMessage(user.error)}
      </InlineAlert>
    )
  }
  return (
    <section className={styles.card} aria-labelledby="profile-title">
      <div className={styles.identity}>
        <LetterAvatar name={user.data.username} size="lg" />
        <h2 id="profile-title">{user.data.username}</h2>
      </div>
      <dl className={styles.facts}>
        <dt>{ACCOUNT_COPY.username}</dt>
        <dd>{user.data.username}</dd>
        <dt>{ACCOUNT_COPY.email}</dt>
        <dd>{user.data.email}</dd>
        <dt>{ACCOUNT_COPY.created}</dt>
        <dd>
          <time dateTime={user.data.created_at}>{formatDate(user.data.created_at)}</time>
        </dd>
      </dl>
      <div className={styles.row}>
        <p className={styles.muted}>{ACCOUNT_COPY.signOutText}</p>
        <Button leadingIcon={<LogOut />} loading={signOut.isPending} onClick={() => signOut.mutate()}>
          {ACCOUNT_COPY.signOut}
        </Button>
      </div>
    </section>
  )
}

export default ProfileCard
