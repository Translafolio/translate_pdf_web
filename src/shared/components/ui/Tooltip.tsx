import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'
import styles from './overlay.module.css'

const TOOLTIP_DELAY_MS = 300

export const TooltipProvider = ({ children }: { children: ReactNode }) => (
  <RadixTooltip.Provider delayDuration={TOOLTIP_DELAY_MS}>{children}</RadixTooltip.Provider>
)

export type TooltipProps = {
  content: string
  /** A single element that accepts a ref, such as a Button or IconButton. */
  children: ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
}

/** Supplementary text only: never the sole accessible name of a control. */
const Tooltip = ({ content, children, side = 'top' }: TooltipProps) => (
  <RadixTooltip.Root>
    <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
    <RadixTooltip.Portal>
      <RadixTooltip.Content side={side} sideOffset={6} className={styles.tooltip}>
        {content}
        <RadixTooltip.Arrow className={styles.tooltipArrow} />
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  </RadixTooltip.Root>
)

export default Tooltip
