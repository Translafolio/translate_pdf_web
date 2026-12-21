import { CircleAlert, CircleCheck, Info, LoaderCircle, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { UI_LABELS } from '../../constants/uiLabels'
import { cx } from '../../utils/cx'
import IconButton from './IconButton'
import styles from './Toast.module.css'

export type ToastTone = 'progress' | 'success' | 'danger' | 'neutral'

export type ToastProps = {
  title: string
  description?: string
  tone?: ToastTone
  /** Overrides the tone's icon. */
  icon?: ReactNode
  /** Progress or details below the text. */
  children?: ReactNode
  actions?: ReactNode
  /** Extra buttons in the top corner, before Dismiss, such as Collapse. */
  controls?: ReactNode
  onDismiss?: () => void
}

const TONE_ICON: Record<ToastTone, ReactNode> = {
  progress: <LoaderCircle className="spin" />,
  success: <CircleCheck />,
  danger: <CircleAlert />,
  neutral: <Info />,
}

/** One job card in the bottom-right stack. Live announcements go through ToastRegion. */
const Toast = ({ title, description, tone = 'neutral', icon, children, actions, controls, onDismiss }: ToastProps) => (
  <article className={cx(styles.toast, styles[tone])} data-controls={Boolean(controls && onDismiss)}>
    <span className={styles.icon} aria-hidden="true">
      {icon ?? TONE_ICON[tone]}
    </span>
    <h3 className={styles.title}>{title}</h3>
    {description ? <p className={styles.description}>{description}</p> : <span />}
    {children ? <div className={styles.body}>{children}</div> : null}
    {actions ? <div className={styles.actions}>{actions}</div> : null}
    {controls || onDismiss ? (
      <div className={styles.controls}>
        {controls}
        {onDismiss ? (
          <IconButton label={UI_LABELS.dismiss} variant="ghost" size="sm" icon={<X />} onClick={onDismiss} />
        ) : null}
      </div>
    ) : null}
  </article>
)

export default Toast
