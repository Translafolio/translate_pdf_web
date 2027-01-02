import { ArrowDown, ArrowUp, X } from 'lucide-react'
import { css } from '../../../styles/css'
import type { PdfFile } from '../../models/api'
import type { TranslateFormValues } from '../../models/translateForm'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'

export type QueueItem = { key: number; stored: PdfFile | null; values: TranslateFormValues }
type Props = {
  items: QueueItem[]
  index: number
  onChange: (items: QueueItem[], index: number) => void
  onApply: () => void
}

const row = css({ display: 'flex', alignItems: 'center', gap: '2', flexWrap: 'wrap' })
const TranslationQueue = ({ items, index, onChange, onApply }: Props) => {
  const move = (to: number) => {
    const next = items.slice()
    next.splice(to, 0, ...next.splice(index, 1))
    onChange(next, to)
  }
  return (
    <section aria-label="Translation queue" className={css({ display: 'grid', gap: '2', minWidth: 0 })}>
      <strong>Translation queue · {items.length} files</strong>
      <div className={row}>
        <select
          aria-label="Edit file settings"
          className={css({ minWidth: 0, flex: 1, bg: 'bg.muted', p: '2', rounded: 'md' })}
          value={index}
          onChange={(event) => onChange(items, Number(event.target.value))}
        >
          {items.map(({ key, stored, values }, i) => (
            <option key={key} value={i}>
              {i + 1}. {stored?.name ?? values.upload!.name}
            </option>
          ))}
        </select>
        <IconButton
          size="sm"
          label="Move earlier"
          disabled={!index}
          icon={<ArrowUp />}
          onClick={() => move(index - 1)}
        />
        <IconButton
          size="sm"
          label="Move later"
          disabled={index === items.length - 1}
          icon={<ArrowDown />}
          onClick={() => move(index + 1)}
        />
        <IconButton
          size="sm"
          label="Remove from queue"
          icon={<X />}
          onClick={() =>
            onChange(
              items.filter((_, i) => i !== index),
              Math.max(0, index - 1),
            )
          }
        />
      </div>
      <div className={row}>
        <Button size="sm" onClick={onApply}>
          Copy languages and model settings to all
        </Button>
      </div>
      <small>Page choices are per file. Keep this tab open while files are submitted in order.</small>
    </section>
  )
}
export default TranslationQueue
