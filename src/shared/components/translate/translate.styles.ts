import { css, selector } from '../../../styles/css'

const advancedSummaryStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  padding: '{spacing.3} {spacing.4}',
  borderRadius: 'inherit',
  color: 'fg',
  fontSize: 'sm',
  fontWeight: '500',
  listStyle: 'none',
  cursor: 'pointer',
  '&::-webkit-details-marker': {
    display: 'none',
  },
  '& svg': {
    width: '16px',
    height: '16px',
    color: 'fg.muted',
    transition: 'rotate 160ms ease-out',
  },
})

export default {
  form: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
  }),
  group: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    minWidth: '0',
    margin: '0',
    padding: '0',
    border: '0',
  }),
  groupLabel: css({
    padding: '0',
    color: 'fg',
    fontSize: 'sm',
    fontWeight: '500',
  }),
  fileSummary: css({
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    padding: '3',
    borderRadius: 'lg',
    background: 'bg.muted',
    boxShadow: 'inset 0 0 0 1px {colors.border}',
    "&[data-invalid='true']": {
      boxShadow: 'inset 0 0 0 1.5px {colors.red.fg}',
    },
  }),
  fileIcon: css({
    display: 'grid',
    flexShrink: '0',
    placeItems: 'center',
    width: '40px',
    height: '40px',
    borderRadius: 'md',
    background: 'colorPalette.subtle',
    color: 'colorPalette.fg',
    '& svg': {
      width: '20px',
      height: '20px',
    },
  }),
  fileText: css({
    display: 'flex',
    flex: '1',
    flexDirection: 'column',
    minWidth: '0',
  }),
  fileName: css({
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '500',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  fileMeta: css({
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  pair: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
    alignItems: 'start',
    gap: '2',
    '@media (max-width: 520px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  }),
  swap: css({
    marginTop: '26px',
    '@media (max-width: 520px)': {
      justifySelf: 'center',
      marginTop: '0',
      rotate: '90deg',
    },
  }),
  advanced: css({
    borderRadius: 'lg',
    background: 'bg.muted',
    ...selector(`&[open] .${advancedSummaryStyle} svg`, {
      rotate: '90deg',
    }),
  }),
  advancedSummary: advancedSummaryStyle,
  advancedBody: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    padding: '{spacing.1} {spacing.4} {spacing.4}',
  }),
  modelFields: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    gap: '3',
    alignItems: 'start',
    '@media (max-width: 520px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  }),
  pageRange: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))',
    gap: '3',
    alignItems: 'start',
  }),
  pageRangeHint: css({
    gridColumn: '1 / -1',
    color: 'fg.muted',
    fontSize: 'xs',
  }),
}
