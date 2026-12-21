import { useNavigate } from '@tanstack/react-router'
import { LogOut, UserRound } from 'lucide-react'
import { SHELL_LABELS } from '../../constants/shellLabels'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { useSignOut } from '../../hooks/useSignOut'
import LetterAvatar from '../ui/LetterAvatar'
import Menu from '../ui/Menu'
import styles from './AppShell.module.css'

/** The avatar at the top right: who is signed in, account settings and sign out. */
const AccountMenu = () => {
  const { data: user } = useCurrentUser()
  const signOut = useSignOut()
  const navigate = useNavigate()

  return (
    <Menu
      heading={
        user ? (
          <>
            <span className={styles.menuName}>{user.username}</span>
            <span>{user.email}</span>
          </>
        ) : undefined
      }
      items={[
        {
          id: 'account',
          label: SHELL_LABELS.accountSettings,
          icon: <UserRound />,
          onSelect: () => navigate({ to: '/settings/account' }),
        },
        {
          id: 'sign-out',
          label: SHELL_LABELS.signOut,
          icon: <LogOut />,
          tone: 'danger',
          separatorBefore: true,
          disabled: signOut.isPending,
          onSelect: () => signOut.mutate(),
        },
      ]}
      trigger={
        <button type="button" className={styles.avatarButton} aria-label={SHELL_LABELS.accountMenu}>
          <LetterAvatar name={user?.username ?? ''} />
        </button>
      }
    />
  )
}

export default AccountMenu
