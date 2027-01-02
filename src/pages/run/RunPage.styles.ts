import { css, selector } from '../../styles/css'

const timelineLabelStyle = css({
  color: 'fg',
})

export default {
  page: css({
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
    maxWidth: '1100px',
  }),
  muted: css({
    margin: '0',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  breadcrumb: css({
    '& ol': {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '1',
      margin: '0',
      padding: '0',
      listStyle: 'none',
      color: 'fg.muted',
      fontSize: 'sm',
    },
    '& li:not(:last-child)::after': {
      content: "'/'",
      marginInlineStart: '1',
      color: 'border.emphasized',
    },
    '& a': {
      color: 'inherit',
      textDecoration: 'none',
    },
    '& a:hover': {
      color: 'colorPalette.fg',
      textDecoration: 'underline',
    },
    "& [aria-current='page']": {
      color: 'fg',
    },
  }),
  breadcrumbFile: css({
    display: 'inline-block',
    maxWidth: '32ch',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    verticalAlign: 'bottom',
  }),
  titleRow: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
    marginBlockStart: '2',
  }),
  title: css({
    margin: '0',
    minWidth: '0',
    color: 'fg',
    fontSize: '3xl',
    fontWeight: '600',
    overflowWrap: 'anywhere',
  }),
  titleActions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    marginInlineStart: 'auto',
  }),
  progress: css({
    marginBlockEnd: '4',
  }),
  columns: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5',
    '@container (min-width: 720px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      alignItems: 'start',
    },
  }),
  properties: css({
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr)',
    gap: '{spacing.3} {spacing.5}',
    margin: '0',
    fontSize: 'sm',
    '& dt': {
      color: 'fg.muted',
    },
    '& dd': {
      margin: '0',
      color: 'fg',
      overflowWrap: 'anywhere',
    },
  }),
  runId: css({
    fontFamily: 'ui-monospace, monospace',
    fontSize: 'xs',
  }),
  model: css({
    overflowWrap: 'anywhere',
  }),
  tokens: css({
    display: 'inline-flex',
    flexDirection: 'column',
  }),
  tokensSplit: css({
    color: 'fg.muted',
    fontSize: 'xs',
  }),
  tokensSum: css({
    margin: '0',
    color: 'fg',
    fontSize: 'sm',
    fontVariantNumeric: 'tabular-nums',
  }),
  timeline: css({
    display: 'flex',
    flexDirection: 'column',
    maxHeight: '480px',
    margin: '0',
    padding: '0',
    overflowY: 'auto',
    listStyle: 'none',
  }),
  timelineItem: css({
    '--dot': '{colors.border.emphasized}',
    position: 'relative',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: '2px {spacing.3}',
    padding: '{spacing.2} 0 {spacing.2} {spacing.6}',
    fontSize: 'sm',
    "&[data-tone='success']": {
      '--dot': '{colors.green.solid}',
    },
    "&[data-tone='danger']": {
      '--dot': '{colors.red.solid}',
    },
    "&[data-tone='info']": {
      '--dot': '{colors.blue.solid}',
    },
    '&::before': {
      position: 'absolute',
      insetBlock: '0',
      insetInlineStart: '7px',
      width: '2px',
      background: 'border',
      content: "''",
    },
    '&:first-child::before': {
      insetBlockStart: '1.2em',
    },
    '&:last-child::before': {
      insetBlockEnd: 'calc(100% - 1.2em)',
    },
    '&::after': {
      position: 'absolute',
      insetBlockStart: 'calc({spacing.2} + 0.4em)',
      insetInlineStart: '3px',
      width: '10px',
      height: '10px',
      borderRadius: 'full',
      background: 'var(--dot)',
      content: "''",
    },
    '&[data-page]::after': {
      insetInlineStart: '5px',
      width: '6px',
      height: '6px',
    },
    ...selector(`&[data-page] .${timelineLabelStyle}`, {
      color: 'fg.muted',
    }),
  }),
  timelineLabel: timelineLabelStyle,
  timelineTime: css({
    marginInlineStart: 'auto',
    color: 'fg.muted',
    fontSize: 'xs',
    fontVariantNumeric: 'tabular-nums',
  }),
}
