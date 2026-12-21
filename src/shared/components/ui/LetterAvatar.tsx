import { cx } from '../../utils/cx'
import { tintForName, type Tint } from '../../utils/tint'
import styles from './LetterAvatar.module.css'

export type LetterAvatarProps = {
  /** The first letter is shown; the name also picks the tint. */
  name: string
  size?: 'sm' | 'md' | 'lg'
  tint?: Tint
  /** Red dot for unseen activity. Describe it in surrounding text for screen readers. */
  badge?: boolean
  className?: string
}

const LetterAvatar = ({ name, size = 'md', tint, badge = false, className }: LetterAvatarProps) => {
  const letter = Array.from(name.trim())[0] ?? '?'
  return (
    <span
      className={cx(styles.avatar, styles[size], styles[tint ?? tintForName(name)], className)}
      aria-hidden="true"
    >
      {letter}
      {badge ? <span className={styles.badge} /> : null}
    </span>
  )
}

export default LetterAvatar
