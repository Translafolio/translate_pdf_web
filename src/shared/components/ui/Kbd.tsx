import type { ReactNode } from 'react'
import styles from './Feedback.styles'

const Kbd = ({ children }: { children: ReactNode }) => <kbd className={styles.kbd}>{children}</kbd>

export default Kbd
