import type { ReactNode } from 'react'
import Panel from '../../../shared/components/ui/Panel'
import styles from '../KitPage.module.css'

type KitSectionProps = {
  title: string
  children: ReactNode
  wide?: boolean
}

const KitSection = ({ title, children, wide = false }: KitSectionProps) => (
  <Panel title={title} className={wide ? styles.wide : undefined}>
    {children}
  </Panel>
)

export default KitSection
