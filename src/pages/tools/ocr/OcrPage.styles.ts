import { css } from '../../../styles/css'

export default {
  page: css({
    containerType: 'inline-size',
  }),
  layout: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5',
    alignItems: 'start',
    '@container (min-width: 900px)': {
      gridTemplateColumns: 'minmax(0, 3fr) minmax(320px, 2fr)',
    },
  }),
  card: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
    padding: '6',
    borderRadius: 'xl',
    '@media (max-width: 767px)': {
      padding: '4',
    },
  }),
  form: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
  }),
  fields: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
    '&[inert]': {
      opacity: '0.6',
    },
  }),
  group: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
  actions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
  }),
  muted: css({
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  startProgress: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
  startLabel: css({
    display: 'flex',
    justifyContent: 'space-between',
    gap: '3',
    color: 'fg',
    fontSize: 'sm',
    fontVariantNumeric: 'tabular-nums',
  }),
  track: css({
    height: '6px',
    overflow: 'hidden',
    borderRadius: 'full',
    background: 'bg.subtle',
  }),
  trackFill: css({
    display: 'block',
    height: '100%',
    borderRadius: 'inherit',
    background: 'colorPalette.fg',
    transition: 'width 160ms ease-out',
  }),
  recentList: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  recentRow: css({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    padding: '{spacing.3} {spacing.4}',
    borderRadius: 'lg',
    background: 'bg.panel',
    boxShadow: 'xs',
    transition: 'box-shadow 160ms ease-out',
    '&:hover': {
      boxShadow: 'md',
    },
    '&:focus-within': {
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
  }),
  recentText: css({
    display: 'flex',
    flexDirection: 'column',
    minWidth: '0',
  }),
  recentLink: css({
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '500',
    textDecoration: 'none',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    '&:focus-visible': {
      boxShadow: 'none',
    },
    '&::after': {
      position: 'absolute',
      inset: '0',
      borderRadius: 'lg',
      content: "''",
    },
  }),
}
