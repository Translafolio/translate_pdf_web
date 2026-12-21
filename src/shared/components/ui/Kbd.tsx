import type { ReactNode } from 'react'
import styles from './Feedback.module.css'

const Kbd = ({ children }: { children: ReactNode }) => <kbd className={styles.kbd}>{children}</kbd>

export default Kbd
