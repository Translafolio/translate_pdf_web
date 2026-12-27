import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from '../../utils/cx'
import { requestDetails, type ErrorDetails } from '../../utils/errorDetails'
import AdvancedDetails from './AdvancedDetails'
import styles from './Feedback.module.css'

type AlertTone = 'info' | 'success' | 'warning' | 'danger'

export type InlineAlertProps = {
  tone?: AlertTone
  title: string
  error?: unknown
  details?: ErrorDetails
  /** Override the alert title when it does not identify the failed operation. */
  failedAction?: string
  /** Plain text for reports when the alert body contains markup. */
  reportMessage?: string
  children?: ReactNode
  /** A recovery action, such as "Try again". */
  action?: ReactNode
  className?: string
}

const TONE_ICON: Record<AlertTone, ReactNode> = {
  info: <Info />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  danger: <CircleAlert />,
}

/** Errors are announced at once (role="alert"); other tones politely. */
const InlineAlert = ({
  tone = 'info',
  title,
  error,
  details,
  children,
  action,
  className,
  failedAction,
  reportMessage,
}: InlineAlertProps) => (
  <div className={cx(styles.alert, styles[tone], className)} role={tone === 'danger' ? 'alert' : 'status'}>
    <span className={styles.alertIcon} aria-hidden="true">
      {TONE_ICON[tone]}
    </span>
    <div className={styles.alertBody}>
      <p className={styles.alertTitle}>{title}</p>
      {children ? <div className={styles.alertText}>{children}</div> : null}
      <AdvancedDetails
        details={details ?? requestDetails(error)}
        failedAction={failedAction ?? title}
        message={reportMessage ?? (typeof children === 'string' ? children : title)}
      />
    </div>
    {action ? <div className={styles.alertAction}>{action}</div> : null}
  </div>
)

export default InlineAlert
