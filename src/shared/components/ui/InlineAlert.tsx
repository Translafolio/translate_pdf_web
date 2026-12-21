import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from '../../utils/cx'
import styles from './Feedback.module.css'

type AlertTone = 'info' | 'success' | 'warning' | 'danger'

export type InlineAlertProps = {
  tone?: AlertTone
  title: string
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
const InlineAlert = ({ tone = 'info', title, children, action, className }: InlineAlertProps) => (
  <div className={cx(styles.alert, styles[tone], className)} role={tone === 'danger' ? 'alert' : 'status'}>
    <span className={styles.alertIcon} aria-hidden="true">
      {TONE_ICON[tone]}
    </span>
    <div className={styles.alertBody}>
      <p className={styles.alertTitle}>{title}</p>
      {children ? <div className={styles.alertText}>{children}</div> : null}
    </div>
    {action ? <div className={styles.alertAction}>{action}</div> : null}
  </div>
)

export default InlineAlert
