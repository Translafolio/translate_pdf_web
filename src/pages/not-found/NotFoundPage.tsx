import { Link } from '@tanstack/react-router'
import { FileQuestion } from 'lucide-react'
import Logo from '../../shared/components/brand/Logo'
import { buttonClasses } from '../../shared/components/ui/buttonClasses'
import { NOT_FOUND_COPY } from './constants/notFoundCopy'
import styles from './NotFoundPage.module.css'

/** Any unknown address. Home sends signed-out people to sign in. */
const NotFoundPage = () => (
  <main className={styles.page}>
    <Logo size={40} withName />
    <section className={styles.card} aria-labelledby="not-found-title">
      <span className={styles.icon} aria-hidden="true">
        <FileQuestion />
      </span>
      <h1 id="not-found-title" className={styles.title}>
        {NOT_FOUND_COPY.title}
      </h1>
      <p className={styles.text}>{NOT_FOUND_COPY.description}</p>
      <Link to="/" className={buttonClasses({ variant: 'primary' })}>
        {NOT_FOUND_COPY.home}
      </Link>
    </section>
  </main>
)

export default NotFoundPage
