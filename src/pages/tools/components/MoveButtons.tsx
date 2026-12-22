import { ArrowDown, ArrowUp } from 'lucide-react'
import IconButton from '../../../shared/components/ui/IconButton'
import { TOOL_RUN_COPY } from '../constants/toolRunCopy'
import styles from './ToolRun.module.css'

export type MoveButtonsProps = {
  name: string
  index: number
  count: number
  onMove: (step: -1 | 1) => void
}

/**
 * Moves an item of a list up or down. At the ends the buttons are only marked
 * as disabled: a truly disabled one would lose the keyboard focus.
 */
const MoveButtons = ({ name, index, count, onMove }: MoveButtonsProps) => {
  const isFirst = index === 0
  const isLast = index === count - 1
  return (
    <>
      <IconButton
        size="sm"
        variant="ghost"
        className={styles.move}
        label={TOOL_RUN_COPY.moveUp(name)}
        icon={<ArrowUp />}
        aria-disabled={isFirst}
        onClick={() => {
          if (!isFirst) onMove(-1)
        }}
      />
      <IconButton
        size="sm"
        variant="ghost"
        className={styles.move}
        label={TOOL_RUN_COPY.moveDown(name)}
        icon={<ArrowDown />}
        aria-disabled={isLast}
        onClick={() => {
          if (!isLast) onMove(1)
        }}
      />
    </>
  )
}

export default MoveButtons
