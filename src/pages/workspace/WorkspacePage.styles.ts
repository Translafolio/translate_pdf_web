import { css, selector } from '../../styles/css'
import { keyframes } from '@emotion/css'

const appearFrames = keyframes({
  from: {
    opacity: '0',
  },
})

const pulseFrames = keyframes({
  to: {
    opacity: '0.6',
  },
})

const thumbSheetStyle = css({
  maxHeight: 'calc(100% - 24px)',
  borderRadius: 'md',
  boxShadow: 'xs',
  transition: 'box-shadow 120ms ease-out',
})

const thumbNumberStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
  minWidth: '24px',
  padding: '0 {spacing.2}',
  borderRadius: 'full',
  textAlign: 'center',
})

const thumbPlaceholderStyle = css({
  width: '92px',
  aspectRatio: '8.5 / 11',
  borderRadius: 'md',
  background: 'bg.panel',
  overflow: 'hidden',
  '& img': {
    display: 'block',
    width: '100%',
  },
})

export default {
  workspace: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
    height: '100%',
    minHeight: '480px',
    '@media (max-width: 767px)': {
      height: 'calc(100svh - 200px)',
    },
  }),
  visuallyHidden: css({
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  }),
  message: css({
    paddingBlock: '8',
  }),
  errorText: css({
    margin: '0',
    color: 'red.fg',
    fontSize: 'sm',
  }),
  toolbar: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '{spacing.2} {spacing.3}',
    padding: '{spacing.2} {spacing.3}',
    borderRadius: 'xl',
    background: 'bg.subtle',
    boxShadow: 'sm',
    backdropFilter: 'blur(12px)',
  }),
  toolGroup: css({
    display: 'flex',
    alignItems: 'center',
    gap: '1',
    minWidth: '0',
    '&:first-child': {
      flex: '1 1 0',
      minWidth: '96px',
    },
    '&:last-child': {
      marginInlineStart: 'auto',
    },
  }),
  fileName: css({
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '600',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  zoomSelect: css({
    width: '104px',
  }),
  pageInput: css({
    width: '3.5em',
    height: '32px',
    padding: '0 {spacing.2}',
    border: '1px solid {colors.border}',
    borderRadius: 'md',
    background: 'bg.panel',
    color: 'fg',
    font: 'inherit',
    fontSize: 'sm',
    textAlign: 'center',
    '&:focus-visible': {
      outline: 'none',
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
  }),
  pageCount: css({
    color: 'fg.muted',
    fontSize: 'sm',
    whiteSpace: 'nowrap',
  }),
  translatePopover: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    width: 'min(360px, calc(100vw - 48px))',
  }),
  bigOption: css({
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    padding: '3',
    border: '0',
    borderRadius: 'lg',
    background: 'bg.muted',
    color: 'fg',
    font: 'inherit',
    textAlign: 'start',
    cursor: 'pointer',
    transition: 'background-color 120ms ease-out',
    '&:hover': {
      background: 'colorPalette.subtle',
    },
    '&:focus-visible': {
      outline: 'none',
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
    '& > svg': {
      flex: 'none',
      width: '22px',
      height: '22px',
      color: 'colorPalette.solid',
    },
    '& > span': {
      display: 'flex',
      flexDirection: 'column',
    },
    '& strong': {
      fontWeight: '600',
    },
    '& strong + span': {
      color: 'fg.muted',
      fontSize: 'sm',
    },
  }),
  moreOptions: css({
    alignSelf: 'flex-start',
    padding: '{spacing.1} 0',
    color: 'colorPalette.fg',
    fontSize: 'sm',
    fontWeight: '500',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  }),
  partialBar: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '{spacing.2} {spacing.4}',
    paddingInline: '3',
    color: 'fg.muted',
    fontSize: 'sm',
    '& strong': {
      color: 'fg',
      fontWeight: '600',
    },
  }),
  body: css({
    display: 'grid',
    flex: '1',
    gridTemplateColumns: '132px minmax(0, 1fr)',
    gap: '3',
    minHeight: '0',
    '&[data-panel]': {
      gridTemplateColumns: '132px minmax(0, 1fr) 300px',
    },
    '&[data-editor]': {
      gridTemplateColumns: '132px minmax(0, 1fr) 320px',
    },
    '@media (max-width: 899px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gridTemplateRows: 'minmax(0, 1fr)',
      '&[data-panel]': {
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
      },
      '&[data-editor]': {
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'minmax(0, 1fr) minmax(0, 56%)',
        '& > aside': { gridArea: '2 / 1' },
      },
    },
  }),
  rail: css({
    '@media (max-width: 899px)': {
      display: 'none',
    },
    minHeight: '0',
    borderRadius: 'xl',
    background: 'bg.muted',
  }),
  panel: css({
    '@media (max-width: 899px)': {
      gridArea: '1 / 1',
      zIndex: '1',
    },
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    minHeight: '0',
    padding: '4',
    overflowY: 'auto',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'sm',
  }),
  railList: css({
    height: '100%',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
  }),
  railSpace: css({
    position: 'relative',
  }),
  thumb: css({
    position: 'absolute',
    insetInline: '0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1',
    padding: '{spacing.2} 0',
    border: '0',
    background: 'none',
    color: 'fg.muted',
    font: 'inherit',
    fontSize: 'xs',
    cursor: 'pointer',
    ...selector(`&:hover .${thumbSheetStyle}`, {
      boxShadow: 'sm',
    }),
    ...selector(`&[data-state='translated'] .${thumbNumberStyle}`, {
      background: 'green.subtle',
      color: 'green.fg',
      fontWeight: '600',
    }),
    ...selector(`&[data-state='translated'] .${thumbSheetStyle}`, {
      boxShadow: '0 0 0 2px {colors.green.solid}',
    }),
    ...selector(`&[data-state='translated'] .${thumbPlaceholderStyle}`, {
      boxShadow: '0 0 0 2px {colors.green.solid}',
    }),
    ...selector(`&[data-state='untranslated'] .${thumbSheetStyle}`, {
      opacity: '0.5',
    }),
    ...selector(`&[aria-current='page'] .${thumbNumberStyle}`, {
      background: 'colorPalette.focusRing',
      color: 'white',
      fontWeight: '600',
    }),
    ...selector(`&[aria-current='page'] .${thumbSheetStyle}`, {
      boxShadow: '0 0 0 2px {colors.colorPalette.focusRing}, {shadows.sm}',
    }),
    ...selector(`&[aria-current='page'] .${thumbPlaceholderStyle}`, {
      boxShadow: '0 0 0 2px {colors.colorPalette.focusRing}, {shadows.sm}',
    }),
    '&:focus-visible': {
      outline: 'none',
    },
    ...selector(`&:focus-visible .${thumbSheetStyle}`, {
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    }),
    ...selector(`&:focus-visible .${thumbPlaceholderStyle}`, {
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    }),
  }),
  thumbSheet: thumbSheetStyle,
  thumbPlaceholder: thumbPlaceholderStyle,
  thumbNumber: thumbNumberStyle,
  canvas: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'safe center',
    gap: '5',
    minHeight: '0',
    padding: '6',
    overflow: 'auto',
    borderRadius: 'xl',
    background: 'bg.subtle',
    overscrollBehavior: 'contain',
    '&:focus-visible': {
      outline: 'none',
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
  }),
  pageRow: css({
    display: 'flex',
    flex: 'none',
    gap: '4',
    scrollMarginBlockStart: '6',
  }),
  pagePill: css({
    position: 'absolute',
    insetBlockEnd: '2',
    insetInlineEnd: '2',
    padding: '2px {spacing.2}',
    borderRadius: 'full',
    background: 'bg.inverted',
    color: 'fg.inverted',
    fontSize: 'xs',
    opacity: '0.8',
  }),
  loadingSheet: css({
    flex: 'none',
    borderRadius: 'lg',
    background: 'bg.panel',
    boxShadow: 'md',
    animation: `${pulseFrames} 1.4s ease-out infinite alternate`,
    "&[data-preview='true']": {
      overflow: 'hidden',
      animation: 'none',
    },
    '& img': {
      display: 'block',
      width: '100%',
      height: '100%',
    },
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  }),
  missingSheet: css({
    flex: 'none',
    borderRadius: 'lg',
    background: 'transparent',
    boxShadow: 'none',
    display: 'grid',
    placeItems: 'center',
    padding: '4',
    border: '2px dashed {colors.border}',
    color: 'fg.muted',
    fontSize: 'sm',
    textAlign: 'center',
  }),
  openingAnchor: css({
    position: 'sticky',
    zIndex: '1',
    insetBlockStart: '0',
    height: '0',
    marginBlockEnd: 'calc(-1 * {spacing.5})',
  }),
  openingPill: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    width: 'max-content',
    padding: '{spacing.2} {spacing.4}',
    borderRadius: 'full',
    background: 'bg.panel',
    boxShadow: 'md',
    color: 'fg',
    fontSize: 'sm',
    animation: `${appearFrames} 0.2s 0.4s both`,
  }),
  openingBytes: css({
    color: 'fg.muted',
    fontVariantNumeric: 'tabular-nums',
  }),
  panelHeader: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '2',
  }),
  panelTitle: css({
    margin: '0',
    color: 'fg',
    fontSize: 'md',
    fontWeight: '600',
  }),
  panelSection: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: '2',
  }),
  panelSubtitle: css({
    margin: '0',
    color: 'fg.muted',
    fontSize: 'xs',
    fontWeight: '600',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  }),
  options: css({
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr)',
    gap: '{spacing.2} {spacing.4}',
    margin: '0',
    fontSize: 'sm',
    '& dt': {
      color: 'fg.muted',
    },
    '& dd': {
      margin: '0',
      overflowWrap: 'anywhere',
    },
  }),
  history: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  historyRow: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: '2px {spacing.2}',
    paddingBlock: '1',
  }),
  historyChip: css({
    display: 'flex',
    minWidth: '0',
  }),
  historyMeta: css({
    gridRow: '2',
    color: 'fg.muted',
    fontSize: 'xs',
  }),
  detailsLink: css({
    color: 'colorPalette.fg',
    fontWeight: '500',
  }),
  historyAction: css({
    gridColumn: '2',
    gridRow: '1 / span 2',
  }),
  showing: css({
    color: 'colorPalette.solid',
    fontSize: 'xs',
    fontWeight: '600',
  }),
  updateBar: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    padding: '{spacing.2} {spacing.2} {spacing.2} {spacing.4}',
    borderRadius: 'md',
    background: 'bg.emphasized',
    boxShadow: 'sm',
    color: 'fg',
  }),
  updateText: css({
    fontSize: 'sm',
  }),
  statusBar: css({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: '2',
    paddingInline: '2',
    color: 'fg.muted',
    fontSize: 'xs',
  }),
}
