import { css } from '../../../styles/css'
import Button from '../../../shared/components/ui/Button'
import IconButton from '../../../shared/components/ui/IconButton'
import { X } from 'lucide-react'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { cx } from '../../../shared/utils/cx'
import { PASSAGE_COPY } from '../constants/passageEditorCopy'
import type { PassageEditor } from '../hooks/usePassageEditor'
import type { PageSize, PassageDraft } from '../models/passageEditor'
import styles from '../WorkspacePage.styles'
import BlockHistory from './BlockHistory'

const field = css({ display: 'grid', gap: '1', fontSize: 'sm', minWidth: 0 })
const fields = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '2',
  padding: '0',
  border: '0',
  minWidth: 0,
})
const input = css({
  bg: 'bg.muted',
  p: '2',
  rounded: 'md',
  width: 'full',
  minWidth: 0,
  maxWidth: '100%',
  color: 'fg',
  '&:focus-visible': { outline: '2px solid {colors.colorPalette.focusRing}' },
})
const text = css({ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: 'fg.muted', fontSize: 'sm' })
const muted = css({ color: 'fg.muted', fontSize: 'xs' })
const actions = css({ display: 'flex', gap: '2', flexWrap: 'wrap' })
const panel = css({ overflow: 'hidden' })
const header = css({ flexShrink: 0 })
const content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  flex: '1 1 0',
  minHeight: 0,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  padding: '1',
})
const footer = css({ display: 'flex', gap: '2', flexWrap: 'wrap', flexShrink: 0, background: 'bg.panel' })

const boxFields = [
  ['x', PASSAGE_COPY.positionX],
  ['y', PASSAGE_COPY.positionY],
  ['width', PASSAGE_COPY.width],
  ['height', PASSAGE_COPY.height],
] as const

type NumberFieldProps = {
  label: string
  value: number
  min: number
  max?: number
  disabled?: boolean
  change: (value: number) => void
}

export const NumberField = ({ label, value, min, max, disabled, change }: NumberFieldProps) => (
  <label className={field}>
    {label}
    <input
      className={input}
      type="number"
      min={min}
      max={max}
      step="any"
      value={Math.round(value * 10) / 10}
      disabled={disabled}
      onChange={(event) => {
        const number = event.target.valueAsNumber
        if (Number.isFinite(number)) change(Math.max(min, Math.min(max ?? number, number)))
      }}
    />
  </label>
)

type PassageFormProps = { draft: PassageDraft; editor: PassageEditor; size: PageSize; runId: string; language: string }

const PassageForm = ({ draft, editor, size, runId, language }: PassageFormProps) => {
  const { values, block } = draft
  const disabled = editor.locked || Boolean(draft.remove || values.show_original)
  return (
    <>
      {block && !block.added ? (
        <div>
          <strong>{PASSAGE_COPY.source}</strong>
          <p dir="auto" className={text}>
            {block.source_text}
          </p>
        </div>
      ) : null}
      <label className={field}>
        {PASSAGE_COPY.translation}
        <textarea
          className={input}
          lang={language}
          dir="auto"
          rows={4}
          value={values.translated_text}
          disabled={disabled}
          spellCheck
          aria-invalid={(editor.dirty && !editor.valid) || undefined}
          onChange={(event) => editor.change({ translated_text: event.target.value })}
        />
      </label>
      {editor.dirty && !editor.valid ? (
        <p role="alert" className={styles.errorText}>
          {PASSAGE_COPY.invalid}
        </p>
      ) : null}
      <fieldset className={fields} disabled={disabled}>
        {boxFields.map(([name, label]) => (
          <NumberField
            key={name}
            label={label}
            value={values.bbox[name]}
            min={0}
            change={(value) => editor.resize({ ...values.bbox, [name]: value }, size)}
          />
        ))}
      </fieldset>
      {values.show_original ? <p role="status">Original content shown. Restore the translation to edit it.</p> : null}
      {draft.remove ? <p role="status">{PASSAGE_COPY.removeReady}</p> : null}
      {block?.original_translated_text != null ? (
        <Button size="sm" disabled={disabled} onClick={editor.restore}>
          {PASSAGE_COPY.restore}
        </Button>
      ) : null}
      {block ? (
        <BlockHistory
          runId={runId}
          block={block}
          locked={disabled}
          restore={(value) => editor.change({ translated_text: value })}
          revert={editor.restore}
        />
      ) : null}
    </>
  )
}

type Props = {
  editor: PassageEditor
  size: PageSize | null
  failed: boolean
  translated: boolean
  runId: string
  language: string
  close: () => void
}

const PassageFields = ({ editor, size, failed, translated, runId, language }: Omit<Props, 'close'>) => {
  const { passages, draft, locked, dirty } = editor
  if (!translated) return <p className={muted}>{PASSAGE_COPY.pageUnavailable}</p>
  if (!size)
    return (
      <p role="status" className={muted}>
        {failed ? PASSAGE_COPY.pageFailed : PASSAGE_COPY.waitingForPage}
      </p>
    )
  if (passages.isPending)
    return (
      <p role="status" className={muted}>
        {PASSAGE_COPY.loading}
      </p>
    )
  if (passages.isError)
    return (
      <Button size="sm" onClick={() => void passages.refetch()}>
        {PASSAGE_COPY.retry}
      </Button>
    )
  return (
    <>
      <div className={actions}>
        <Button size="sm" disabled={dirty || locked} onClick={() => editor.add(size)}>
          {PASSAGE_COPY.add}
        </Button>
      </div>
      {passages.data.length > 0 ? (
        <label className={field}>
          {PASSAGE_COPY.passages}
          <select
            className={input}
            disabled={dirty || locked}
            value={draft?.block?.id ?? ''}
            onChange={(event) => {
              const block = passages.data.find(({ id }) => id === event.target.value)
              if (block) editor.choose(block)
            }}
          >
            <option value="" disabled>
              {PASSAGE_COPY.pick}
            </option>
            {passages.data.map((block) => (
              <option key={block.id} value={block.id}>
                {PASSAGE_COPY.passage(block.order)}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {draft ? (
        <PassageForm draft={draft} editor={editor} size={size} runId={runId} language={language} />
      ) : (
        <p className={muted}>{PASSAGE_COPY.choose}</p>
      )}
    </>
  )
}

const PassageActions = ({ editor }: { editor: PassageEditor }) => (
  <>
    {editor.error ? (
      <p role="alert" className={styles.errorText}>
        {PASSAGE_COPY.saveFailed}. {errorMessage(editor.error)}
      </p>
    ) : null}
    <footer className={footer}>
      <Button
        size="sm"
        variant="primary"
        disabled={!editor.dirty || !editor.valid || editor.locked}
        loading={editor.saving}
        onClick={() => void editor.save()}
      >
        {PASSAGE_COPY.save}
      </Button>
      <Button size="sm" disabled={editor.saving} onClick={editor.cancel}>
        {PASSAGE_COPY.cancel}
      </Button>
    </footer>
  </>
)

const PassageEditorPanel = (props: Props) => {
  const { editor, size, close } = props
  return (
    <aside className={cx(styles.panel, panel)} role="region" aria-label={PASSAGE_COPY.title(editor.page)}>
      <header className={cx(styles.panelHeader, header)}>
        <h2 className={styles.panelTitle}>{PASSAGE_COPY.title(editor.page)}</h2>
        {editor.saved ? (
          <span role="status" className={muted}>
            Saved
          </span>
        ) : null}
        <IconButton
          size="sm"
          variant="ghost"
          label={PASSAGE_COPY.close}
          icon={<X />}
          disabled={editor.dirty || editor.saving}
          onClick={close}
        />
      </header>
      <div className={content}>
        <p className={muted}>
          Fonts may differ in preview. Updating the PDF may use tokens to match fonts and layout.
        </p>
        {editor.dirty ? (
          <p role="status" className={muted}>
            Save or cancel your changes, then close the editor to switch views.
          </p>
        ) : null}
        <PassageFields {...props} />
      </div>
      {size && editor.passages.data && editor.draft ? <PassageActions editor={editor} /> : null}
    </aside>
  )
}

export default PassageEditorPanel
