import * as RadixDialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { UI_LABELS } from '../../constants/uiLabels'
import IconButton from './IconButton'
import styles from './overlay.module.css'

export type ModalFrameProps = {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

/** Title, close button, scrolling body and footer, shared by Dialog and Drawer. */
const ModalFrame = ({ title, description, children, footer }: ModalFrameProps) => (
  <>
    <header className={styles.modalHeader}>
      <div>
        <RadixDialog.Title className={styles.modalTitle}>{title}</RadixDialog.Title>
        {description ? (
          <RadixDialog.Description className={styles.modalDescription}>{description}</RadixDialog.Description>
        ) : null}
      </div>
      <RadixDialog.Close asChild>
        <IconButton label={UI_LABELS.close} variant="ghost" size="sm" icon={<X />} />
      </RadixDialog.Close>
    </header>
    <div className={styles.modalBody}>{children}</div>
    {footer ? <footer className={styles.modalFooter}>{footer}</footer> : null}
  </>
)

export default ModalFrame
