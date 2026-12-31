import { css } from '../../styles/css'
import overlay from '../../shared/components/ui/overlay.styles'

export default {
  page: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '6',
    maxWidth: '880px',
  }),
  muted: css({
    margin: '0',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  section: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
  }),
  sectionHeader: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: '3',
    '& h2': {
      margin: '0 0 {spacing.1}',
      color: 'fg',
      fontSize: 'lg',
      fontWeight: '600',
    },
  }),
  cards: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '3',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  credential: css({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '3',
    padding: '4',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'xs',
  }),
  credentialText: css({
    display: 'flex',
    flex: '1',
    flexDirection: 'column',
    gap: '2px',
    minWidth: '0',
  }),
  credentialName: css({
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '600',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  credentialMeta: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    overflowWrap: 'anywhere',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  keyEnding: css({
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '0.04em',
  }),
  tlsOff: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    color: 'red.fg',
    fontWeight: '500',
  }),
  baseUrl: css({
    position: 'relative',
  }),
  urlHint:
    overlay.tooltip +
    ' ' +
    css({
      position: 'absolute',
      bottom: 'calc(100% + {spacing.1})',
      left: '0',
      pointerEvents: 'none',
    }),
  form: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
  }),
  routing: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
  }),
  routingRow: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
    minWidth: '0',
    margin: '0',
    padding: '4',
    border: '0',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'xs',
  }),
  routingHeading: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  }),
  routingLabel: css({
    color: 'fg',
    fontWeight: '600',
  }),
  routingFields: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    gap: '3',
    alignItems: 'start',
    '@media (max-width: 640px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  }),
  limits: css({
    gridColumn: '1 / -1',
    '& summary': {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '1',
      color: 'fg.muted',
      fontSize: 'sm',
      fontWeight: '500',
      cursor: 'pointer',
      listStyle: 'none',
    },
    '& summary::-webkit-details-marker': {
      display: 'none',
    },
    '& summary svg': {
      transition: 'transform 120ms ease-out',
    },
    '&[open] summary svg': {
      transform: 'rotate(90deg)',
    },
    '& summary:focus-visible': {
      borderRadius: 'sm',
      outline: 'none',
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
  }),
  limitFields: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    gap: '3',
    marginBlockStart: '3',
    '@media (max-width: 640px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  }),
  formActions: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '3',
  }),
  saved: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    color: 'green.fg',
    fontSize: 'sm',
  }),
}
