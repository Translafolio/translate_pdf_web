import { css } from '../../styles/css'

export default {
  page: css({
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
  }),
  summary: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
    padding: '5',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'sm',
  }),
  usageHead: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: '2',
  }),
  usageTitle: css({
    margin: '0',
    color: 'fg',
    fontSize: 'lg',
    fontWeight: '600',
  }),
  usageValue: css({
    color: 'fg.muted',
    fontSize: 'sm',
    fontVariantNumeric: 'tabular-nums',
  }),
  meter: css({
    width: '100%',
    height: '12px',
    border: '0',
    borderRadius: 'full',
    background: 'colorPalette.subtle',
    appearance: 'none',
    '&::-webkit-meter-bar': {
      height: '12px',
      border: '0',
      borderRadius: 'full',
      background: 'colorPalette.subtle',
    },
    '&::-webkit-meter-optimum-value': {
      borderRadius: 'full',
      background: 'colorPalette.focusRing',
    },
    '&::-webkit-meter-suboptimum-value': {
      borderRadius: 'full',
      background: 'colorPalette.focusRing',
    },
    '&::-webkit-meter-even-less-good-value': {
      borderRadius: 'full',
      background: 'colorPalette.focusRing',
    },
    "&[data-level='high']::-webkit-meter-optimum-value": {
      background: 'red.fg',
    },
    "&[data-level='high']::-webkit-meter-suboptimum-value": {
      background: 'red.fg',
    },
    "&[data-level='high']::-webkit-meter-even-less-good-value": {
      background: 'red.fg',
    },
    '&::-moz-meter-bar': {
      borderRadius: 'full',
      background: 'colorPalette.focusRing',
    },
    "&[data-level='high']::-moz-meter-bar": {
      background: 'red.fg',
    },
  }),
  stats: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
    gap: '3',
    margin: '0',
    '@container (max-width: 640px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
  }),
  stat: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    padding: '3',
    borderRadius: 'lg',
    background: 'bg.muted',
    '& dt': {
      color: 'fg.muted',
      fontSize: 'xs',
    },
    '& dd': {
      margin: '0',
      color: 'fg',
      fontWeight: '600',
      fontVariantNumeric: 'tabular-nums',
    },
    '@container (max-width: 640px)': {
      '&:last-child:nth-child(odd)': {
        gridColumn: '1 / -1',
      },
    },
  }),
  toolbar: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
  }),
  search: css({
    flex: '1 1 240px',
    maxWidth: '360px',
  }),
  sort: css({
    flex: '0 0 200px',
  }),
  count: css({
    marginInlineStart: 'auto',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  sizeCell: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    minWidth: '96px',
  }),
  sizeValue: css({
    color: 'fg',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  }),
  sizeBar: css({
    display: 'block',
    width: '100%',
    maxWidth: '120px',
    height: '6px',
    overflow: 'hidden',
    borderRadius: 'full',
    background: 'colorPalette.subtle',
    '& > span': {
      display: 'block',
      height: '100%',
      borderRadius: 'inherit',
      background: 'colorPalette.border',
    },
  }),
  skeletonRows: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
}
