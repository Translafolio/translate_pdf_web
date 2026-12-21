/** Plain anchors for the shell's typed links (links.ts). */
import type { ComponentProps, ReactNode } from 'react'
import { cx } from '../../utils/cx'
import styles from './AppShell.module.css'

type RailAnchorProps = ComponentProps<'a'> & { icon: ReactNode; label: string }

export const RailAnchor = ({ icon, label, className, ...props }: RailAnchorProps) => (
  <a {...props} aria-label={label} className={cx(styles.railLink, className)}>
    <span aria-hidden="true">{icon}</span>
  </a>
)

type PanelAnchorProps = ComponentProps<'a'> & { icon: ReactNode; trailing?: ReactNode }

export const PanelAnchor = ({ icon, trailing, className, children, ...props }: PanelAnchorProps) => (
  <a {...props} className={cx(styles.panelLink, className)}>
    <span aria-hidden="true">{icon}</span>
    {children}
    {trailing ? <span className={styles.panelLinkTrailing}>{trailing}</span> : null}
  </a>
)

type TabAnchorProps = ComponentProps<'a'> & { icon: ReactNode }

export const TabAnchor = ({ icon, className, children, ...props }: TabAnchorProps) => (
  <a {...props} className={cx(styles.tab, className)}>
    <span aria-hidden="true">{icon}</span>
    {children}
  </a>
)
