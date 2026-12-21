import { Link } from '@tanstack/react-router'
import { RefreshCw, TriangleAlert } from 'lucide-react'
import Button from '../../shared/components/ui/Button'
import { buttonClasses } from '../../shared/components/ui/buttonClasses'
import { ROUTE_ERROR_COPY } from './constants/routeErrorCopy'
import styles from './RouteErrorPage.module.css'

/**
 * Shown where a page failed to load or render, usually a page chunk that
 * changed with a deploy or a dropped connection. Data errors are handled by
 * each page.
 */
const RouteErrorPage = () => (
  <section className={styles.page} role="alert" aria-labelledby="route-error-title">
    <span className={styles.icon} aria-hidden="true">
      <TriangleAlert />
    </span>
    <h1 id="route-error-title" className={styles.title}>
      {ROUTE_ERROR_COPY.title}
    </h1>
    <p className={styles.text}>{ROUTE_ERROR_COPY.description}</p>
    <div className={styles.actions}>
      <Link to="/" className={buttonClasses({ variant: 'ghost' })}>
        {ROUTE_ERROR_COPY.home}
      </Link>
      <Button variant="primary" leadingIcon={<RefreshCw />} onClick={() => window.location.reload()}>
        {ROUTE_ERROR_COPY.reload}
      </Button>
    </div>
  </section>
)

export default RouteErrorPage
