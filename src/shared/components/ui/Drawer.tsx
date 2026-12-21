import * as RadixDialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import ModalFrame from './ModalFrame'
import { noDescriptionProps } from './overlayProps'
import styles from './overlay.module.css'

export type DrawerProps = {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  side?: 'left' | 'right'
  trigger?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/** A side sheet: the context panel and workspace panels on narrow screens. */
const Drawer = ({ title, description, children, footer, side = 'right', trigger, open, onOpenChange }: DrawerProps) => (
  <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
    {trigger ? <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger> : null}
    <RadixDialog.Portal>
      <RadixDialog.Overlay className={styles.backdrop} />
      <RadixDialog.Content className={styles.drawer} data-side={side} {...noDescriptionProps(description)}>
        <ModalFrame title={title} description={description} footer={footer}>
          {children}
        </ModalFrame>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  </RadixDialog.Root>
)

export default Drawer
