import { Link } from '@tanstack/react-router'
import Logo from '../../shared/components/brand/Logo'
import { APP_NAME } from '../../shared/constants/app'
import styles from './HomePage.module.css'

const HOME_TEXT = 'Translate PDFs while keeping their layout. The workspace arrives with the next phase.'
const KIT_LINK_LABEL = 'Open the UI kit'

/** Placeholder until the dashboard and app shell (PLAN.md Phase 2–3). */
const HomePage = () => (
  <main className={styles.page}>
    <div className={styles.card}>
      <Logo size={56} />
      <h1 className={styles.title}>{APP_NAME}</h1>
      <p className={styles.text}>{HOME_TEXT}</p>
      {import.meta.env.DEV ? <Link to="/_kit">{KIT_LINK_LABEL}</Link> : null}
    </div>
  </main>
)

export default HomePage
