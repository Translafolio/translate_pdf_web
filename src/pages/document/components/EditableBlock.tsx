import { Copy, Ellipsis, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import IconButton from '../../../shared/components/ui/IconButton'
import Menu from '../../../shared/components/ui/Menu'
import type { TextBlock } from '../../../shared/models/api'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import { useBlockEditor } from '../hooks/useBlockEditor'
import styles from '../DocumentOverviewPage.module.css'

export type EditableBlockProps = { runId: string; block: TextBlock }

const copy = (text: string) => navigator.clipboard?.writeText(text).catch(() => undefined)

/**
 * One block of translated text as an editable paragraph. Its source shows on
 * hover, and a floating toolbar appears while it is focused (image 4).
 */
const EditableBlock = ({ runId, block }: EditableBlockProps) => {
  const editor = useBlockEditor(runId, block)
  const [copied, setCopied] = useState(false)
  const sourceId = `source-${block.id}`
  const hintId = `hint-${block.id}`

  const copySource = () => {
    void copy(block.source_text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={styles.block} data-edited={editor.edited || undefined}>
      <p id={sourceId} className={styles.blockSource}>
        <span className={styles.visuallyHidden}>{OVERVIEW_COPY.sourceLabel}: </span>
        {block.source_text}
      </p>
      <div className={styles.blockBody}>
        {editor.edited ? (
          <span className={styles.editedDot} title={OVERVIEW_COPY.editedMark} aria-hidden="true" />
        ) : null}
        <textarea
          className={styles.blockText}
          value={editor.text}
          aria-label={OVERVIEW_COPY.blockLabel(block.page, block.order)}
          aria-describedby={editor.empty ? `${sourceId} ${hintId}` : sourceId}
          aria-invalid={editor.empty || undefined}
          onChange={(event) => editor.change(event.target.value)}
          onBlur={editor.flush}
          rows={1}
          spellCheck
        />
        <div className={styles.blockToolbar} role="toolbar" aria-label={OVERVIEW_COPY.more}>
          {editor.edited ? (
            <button type="button" className={styles.toolbarButton} onClick={editor.revert}>
              <RotateCcw aria-hidden="true" size={14} />
              {OVERVIEW_COPY.revert}
            </button>
          ) : null}
          <button type="button" className={styles.toolbarButton} onClick={copySource}>
            <Copy aria-hidden="true" size={14} />
            {copied ? OVERVIEW_COPY.copied : OVERVIEW_COPY.copySource}
          </button>
          <Menu
            trigger={<IconButton size="sm" variant="ghost" label={OVERVIEW_COPY.more} icon={<Ellipsis />} />}
            items={[{ id: 'copy-translation', label: OVERVIEW_COPY.copyTranslation, onSelect: () => void copy(editor.text) }]}
          />
        </div>
      </div>
      {editor.empty ? (
        <p id={hintId} className={styles.blockHint}>
          {OVERVIEW_COPY.emptyBlock}
        </p>
      ) : null}
    </div>
  )
}

export default EditableBlock
