import { Redo2, Undo2, Trash2, RotateCcw } from 'lucide-react'
import { css } from '../../../styles/css'
import IconButton from '../../../shared/components/ui/IconButton'
import { PASSAGE_COPY } from '../constants/passageEditorCopy'
import type { PassageEditor } from '../hooks/usePassageEditor'
import { usePassageShortcuts } from '../hooks/usePassageShortcuts'
import { DEFAULT_BACKGROUND_COLOR } from '../utils/passageDraft'
import { NumberField } from './PassageEditorPanel'

const toolbar = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  bg: 'bg.panel',
  rounded: 'lg',
  px: '3',
  py: '2',
  minWidth: 0,
  overflowX: 'auto',
  flexShrink: 0,
  '& > div': { display: 'flex', gap: '1' },
  '@media (max-width: 720px)': {
    display: 'grid',
    gridTemplateColumns: 'minmax(96px,1.3fr) repeat(2,minmax(0,1fr))',
    gap: '1',
    px: '2',
    py: '1',
    '& fieldset': { display: 'contents' },
    '& > div': { gap: 0 },
    '& label': { minWidth: 0, fontSize: 'xs' },
    '& input[type=number]': { maxWidth: '100%' },
  },
})
const fields = css({
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  padding: 0,
  border: 0,
  '& label': { fontSize: 'xs', whiteSpace: 'nowrap' },
  '& input[type=number]': { width: '5rem', padding: '1', bg: 'bg.muted', rounded: 'md', color: 'fg' },
})
const field = css({ display: 'grid', gap: '1', minWidth: 0 })
const checkbox = css({ display: 'flex', gap: '1', alignItems: 'center' })
const input = css({
  width: 'full',
  minWidth: 0,
  maxWidth: '5rem',
  height: '7',
  border: 0,
  bg: 'transparent',
  padding: 0,
  cursor: 'pointer',
})
const asPercent = (value: number | null) => Math.round((value ?? 1) * 100)

const Appearance = ({ editor }: { editor: PassageEditor }) => {
  const draft = editor.draft
  if (!draft) return null
  const { values } = draft
  const background = values.background_enabled ?? true
  return (
    <fieldset className={fields} disabled={editor.locked || draft.remove || Boolean(values.show_original)}>
      <label className={field}>
        Font size (pt)
        <input
          type="number"
          placeholder="Auto"
          min={1}
          max={512}
          step="any"
          value={values.font_size ?? ''}
          onChange={(event) =>
            editor.change({ font_size: event.target.value === '' ? null : event.target.valueAsNumber })
          }
        />
      </label>
      <label className={checkbox}>
        <input
          type="checkbox"
          checked={background}
          onChange={(event) => editor.change({ background_enabled: event.target.checked })}
        />
        {PASSAGE_COPY.background}
      </label>
      <label className={field}>
        {PASSAGE_COPY.backgroundColor}
        <input
          className={input}
          type="color"
          value={values.background_color ?? DEFAULT_BACKGROUND_COLOR}
          disabled={!background}
          onChange={(event) => editor.change({ background_color: event.target.value })}
        />
      </label>
      <NumberField
        label={PASSAGE_COPY.backgroundOpacity}
        min={0}
        max={100}
        value={asPercent(values.background_opacity)}
        disabled={!background}
        change={(value) => editor.change({ background_opacity: value / 100 })}
      />
      <NumberField
        label={PASSAGE_COPY.textOpacity}
        min={0}
        max={100}
        value={asPercent(values.text_opacity)}
        change={(value) => editor.change({ text_opacity: value / 100 })}
      />
    </fieldset>
  )
}

const PassageToolbar = ({ editor }: { editor: PassageEditor }) => {
  usePassageShortcuts(editor)
  const restore = editor.draft?.values.show_original
  const label = restore ? 'Restore translation' : PASSAGE_COPY.remove
  return (
    <div role="toolbar" aria-label="Text box tools" className={toolbar}>
      <div>
        <IconButton
          size="sm"
          label="Undo"
          title="Undo (Ctrl + Z)"
          aria-keyshortcuts="Control+z"
          icon={<Undo2 />}
          disabled={!editor.canUndo || editor.locked}
          onClick={editor.undo}
        />
        <IconButton
          size="sm"
          label="Redo"
          title="Redo (Ctrl + Y)"
          aria-keyshortcuts="Control+y"
          icon={<Redo2 />}
          disabled={!editor.canRedo || editor.locked}
          onClick={editor.redo}
        />
        <IconButton
          size="sm"
          label={label}
          title={restore ? label : 'Remove text box (Delete)'}
          aria-keyshortcuts={restore ? undefined : 'Delete'}
          icon={restore ? <RotateCcw /> : <Trash2 />}
          disabled={!editor.draft?.block || editor.locked || editor.draft.remove}
          onClick={editor.remove}
        />
      </div>
      <Appearance editor={editor} />
    </div>
  )
}
export default PassageToolbar
