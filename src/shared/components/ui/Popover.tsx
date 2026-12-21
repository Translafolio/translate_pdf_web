import * as RadixPopover from '@radix-ui/react-popover'
import type { ReactNode } from 'react'
import { cx } from '../../utils/cx'
import styles from './overlay.module.css'

export type PopoverProps = {
  /** The element that toggles the popover. It must accept a ref (a button). */
  trigger: ReactNode
  children: ReactNode
  /** Accessible name of the popover content. */
  label: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

const Popover = ({
  trigger,
  children,
  label,
  side = 'bottom',
  align = 'center',
  open,
  onOpenChange,
  className,
}: PopoverProps) => (
  <RadixPopover.Root open={open} onOpenChange={onOpenChange}>
    <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
    <RadixPopover.Portal>
      <RadixPopover.Content
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={12}
        aria-label={label}
        className={cx(styles.content, styles.popover, className)}
      >
        {children}
      </RadixPopover.Content>
    </RadixPopover.Portal>
  </RadixPopover.Root>
)

export default Popover
