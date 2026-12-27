import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ErrorDetails } from '../../utils/errorDetails'
import Button from './Button'
import styles from './Feedback.module.css'

const SUMMARY = 'Advanced details'
const COPY = 'Copy details'
const COPIED = 'Copied'
const BLOCKED = 'Couldn’t copy automatically. Select the details above and copy them manually.'
const COPIED_MS = 2_000

const CopyDetails = ({ text }: { text: string }) => {
  const [status, setStatus] = useState<'idle' | 'copied' | 'blocked'>('idle')
  const copied = status === 'copied'

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setStatus('idle'), COPIED_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('blocked')
    }
  }

  return (
    <div className={styles.copyDetails}>
      <Button size="sm" leadingIcon={copied ? <Check /> : <Copy />} onClick={copy}>
        <span aria-live="polite">{copied ? COPIED : COPY}</span>
      </Button>
      {status === 'blocked' ? <p role="status">{BLOCKED}</p> : null}
    </div>
  )
}

type AdvancedDetailsProps = {
  details?: ErrorDetails
  failedAction: string
  message: string
}

const AdvancedDetails = ({ details, failedAction, message }: AdvancedDetailsProps) => {
  const [open, setOpen] = useState(false)
  if (!details) return null
  const rows = Object.entries(details)
  if (!rows.length) return null
  const text = [['Action', failedAction], ['Message', message], ...rows]
    .map(([label, value]) => `${label}: ${value}`)
    .join('\n')

  return (
    <details className={styles.details} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{SUMMARY}</summary>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><code>{value}</code></dd>
          </div>
        ))}
      </dl>
      {open ? <CopyDetails key={text} text={text} /> : null}
    </details>
  )
}

export default AdvancedDetails
