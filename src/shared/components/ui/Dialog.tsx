import * as RadixDialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import ModalFrame from './ModalFrame'
import { noDescriptionProps } from './overlayProps'
import styles from './overlay.module.css'

export type DialogProps = {
  title: string
  description?: string
  children: ReactNode
  /** Actions at the bottom, primary last. */
  footer?: ReactNode
  /** An element that opens the dialog. Omit it to control the dialog with `open`. */
  trigger?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  size?: 'sm' | 'md' | 'lg'
  /** Moves the focus once a dialog without a `trigger` has closed. */
  onClosed?: () => void
}

const Dialog = ({
  title,
  description,
  children,
  footer,
  trigger,
  open,
  onOpenChange,
  size = 'md',
  onClosed,
}: DialogProps) => (
  <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
    {trigger ? <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger> : null}
    <RadixDialog.Portal>
      <RadixDialog.Overlay className={styles.backdrop} />
      <RadixDialog.Content
        className={styles.dialog}
        data-size={size}
        onCloseAutoFocus={onClosed}
        {...noDescriptionProps(description)}
      >
        <ModalFrame title={title} description={description} footer={footer}>
          {children}
        </ModalFrame>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>
)

export default Dialog
