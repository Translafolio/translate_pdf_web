import { css, selector } from '../../../styles/css'

const inputStyle = css({
  flex: '1',
  minWidth: '0',
  height: '100%',
  border: '0',
  background: 'transparent',
  color: 'fg',
  outline: 'none',
  // The parent control supplies the focus ring around the input and its icons.
  '&:focus-visible': {
    outline: 'none',
    boxShadow: 'none',
  },
  '&::placeholder': {
    color: 'fg.muted',
  },
})

const checkboxMarkStyle = css({
  position: 'absolute',
  inset: '0',
  margin: 'auto',
  width: '14px',
  height: '14px',
  color: 'white',
  pointerEvents: 'none',
  opacity: '0',
  scale: '0.6',
  transition: 'opacity 120ms ease-out, scale 160ms ease-out',
})

export default {
  field: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    minWidth: '0',
  }),
  label: css({
    color: 'fg',
    fontSize: 'sm',
    fontWeight: '500',
  }),
  hint: css({
    color: 'fg.muted',
    fontSize: 'xs',
  }),
  error: css({
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    color: 'red.fg',
    fontSize: 'xs',
    fontWeight: '500',
  }),
  control: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    height: '44px',
    padding: '0 {spacing.3}',
    borderRadius: 'md',
    background: 'bg.muted',
    transition: 'background-color 160ms ease-out',
    '&:hover': { background: 'bg.emphasized' },
    '&:focus-within': {
      boxShadow: 'inset 0 0 0 2px {colors.colorPalette.focusRing}',
    },
    "&[data-invalid='true']": {
      boxShadow: 'inset 0 0 0 1.5px {colors.red.fg}',
    },
    "&[data-disabled='true']": {
      background: 'bg.subtle',
      color: 'fg.subtle',
    },
  }),
  input: inputStyle,
  adornment: css({
    display: 'inline-flex',
    flexShrink: '0',
    color: 'fg.muted',
    '& svg': {
      width: '18px',
      height: '18px',
    },
  }),
  search: css({
    height: '40px',
    padding: '0 {spacing.2} 0 {spacing.4}',
    borderRadius: 'md',
    background: 'bg.muted',
    ...selector(`& .${inputStyle}::-webkit-search-cancel-button`, {
      display: 'none',
    }),
  }),
  selectTrigger: css({
    width: '100%',
    justifyContent: 'space-between',
    border: '0',
    color: 'fg',
    textAlign: 'start',
    cursor: 'pointer',
    '&:focus-visible': {
      boxShadow: 'inset 0 0 0 2px {colors.colorPalette.focusRing}',
    },
    '&[data-placeholder]': {
      color: 'fg.muted',
    },
  }),
  selectValue: css({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  segmented: css({
    flexWrap: 'wrap',
    display: 'inline-flex',
    gap: '2px',
    padding: '3px',
    borderRadius: 'full',
    background: 'bg.muted',
  }),
  segment: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    height: '32px',
    padding: '0 {spacing.4}',
    border: '0',
    borderRadius: 'full',
    background: 'transparent',
    color: 'fg.muted',
    fontSize: 'sm',
    fontWeight: '500',
    transition: 'background-color 160ms ease-out, color 160ms ease-out, box-shadow 160ms ease-out',
    '&:hover:not(:disabled)': {
      color: 'fg',
    },
    "&[data-state='on']": {
      background: 'bg.panel',
      color: 'fg',
      boxShadow: 'sm',
    },
    '& svg': {
      width: '16px',
      height: '16px',
    },
  }),
  switchRow: css({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '3',
  }),
  switch: css({
    position: 'relative',
    flexShrink: '0',
    width: '40px',
    height: '24px',
    padding: '0',
    border: '0',
    borderRadius: 'full',
    background: 'border.emphasized',
    transition: 'background-color 160ms ease-out',
    "&[data-state='checked']": {
      background: 'colorPalette.solid',
    },
  }),
  switchThumb: css({
    display: 'block',
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    background: 'white',
    boxShadow: 'sm',
    transform: 'translateX(3px)',
    transition: 'transform 160ms ease-out',
    "&[data-state='checked']": {
      transform: 'translateX(19px)',
    },
  }),
  switchText: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    paddingTop: '2px',
  }),
  slider: css({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    height: '24px',
    touchAction: 'none',
    userSelect: 'none',
  }),
  sliderTrack: css({
    position: 'relative',
    flex: '1',
    height: '6px',
    borderRadius: 'full',
    background: 'colorPalette.subtle',
  }),
  sliderRange: css({
    position: 'absolute',
    height: '100%',
    borderRadius: 'inherit',
    background: 'colorPalette.focusRing',
  }),
  sliderThumb: css({
    display: 'block',
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    background: 'white',
    boxShadow: '{shadows.md}, inset 0 0 0 1.5px {colors.colorPalette.focusRing}',
    transition: 'transform 120ms ease-out',
    '&:hover': {
      transform: 'scale(1.08)',
    },
  }),
  sliderTicks: css({
    display: 'flex',
    justifyContent: 'space-between',
    color: 'fg.muted',
    fontSize: 'xs',
  }),
  sliderTick: css({
    "&[data-active='true']": {
      color: 'fg',
      fontWeight: '500',
    },
  }),
  dropzone: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2',
    padding: '{spacing.8} {spacing.6}',
    borderRadius: 'md',
    background: 'bg.subtle',
    textAlign: 'center',
    transition: 'background-color 160ms ease-out, transform 160ms ease-out',
    '&:focus-within': {
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
    "&[data-dragging='true']": {
      boxShadow: 'inset 0 0 0 2px {colors.colorPalette.focusRing}',
      background: 'colorPalette.subtle',
      transform: 'scale(1.01)',
    },
    "&[data-disabled='true']": {
      opacity: '0.6',
    },
  }),
  dropzoneIcon: css({
    display: 'grid',
    placeItems: 'center',
    boxSize: '8',
    color: 'colorPalette.fg',
  }),
  dropzoneTitle: css({
    color: 'fg',
    fontSize: 'md',
    fontWeight: '500',
  }),
  dropzoneBrowse: css({
    color: 'colorPalette.fg',
    fontWeight: '500',
    textDecoration: 'underline',
    textUnderlineOffset: '2px',
    cursor: 'pointer',
  }),
  checkboxRow: css({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '3',
  }),
  checkboxBox: css({
    position: 'relative',
    display: 'inline-grid',
    flexShrink: '0',
    width: '20px',
    height: '20px',
    marginTop: '1px',
  }),
  checkbox: css({
    appearance: 'none',
    width: '20px',
    height: '20px',
    margin: '0',
    borderRadius: '6px',
    background: 'bg.panel',
    boxShadow: 'inset 0 0 0 1.5px {colors.border.emphasized}',
    cursor: 'pointer',
    transition: 'background-color 160ms ease-out, box-shadow 160ms ease-out',
    '&:hover:not(:disabled)': {
      boxShadow: 'inset 0 0 0 1.5px {colors.colorPalette.focusRing}',
    },
    '&:checked': {
      background: 'colorPalette.solid',
      boxShadow: 'none',
    },
    '&:focus-visible': {
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
    ...selector(`&:checked + .${checkboxMarkStyle}`, {
      opacity: '1',
      scale: '1',
    }),
  }),
  checkboxMark: checkboxMarkStyle,
}
