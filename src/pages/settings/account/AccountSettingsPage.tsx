import PageHeader from '../../../shared/components/layout/PageHeader'
import DangerZone from './components/DangerZone'
import ProfileCard from './components/ProfileCard'
import SecurityCard from './components/SecurityCard'
import { ACCOUNT_COPY } from './constants/accountCopy'
import styles from './AccountSettingsPage.module.css'

/** Profile, password, sessions and account deletion (PLAN.md §5.6). */
const AccountSettingsPage = () => (
  <div className={styles.page}>
    <PageHeader title={ACCOUNT_COPY.title} description={ACCOUNT_COPY.description} />
    <ProfileCard />
    <SecurityCard />
    <DangerZone />
  </div>
)

export default AccountSettingsPage
