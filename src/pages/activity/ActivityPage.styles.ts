import { css } from '../../styles/css'

export default {
  page: css({
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    gap: '6',
  }),
  visuallyHidden: css({
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  }),
  muted: css({
    margin: '0',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  section: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
  }),
  sectionHeader: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    '& h2': {
      margin: '0',
      color: 'fg',
      fontSize: 'lg',
      fontWeight: '600',
    },
  }),
  cardHeader: css({
    '& h2': {
      margin: '0',
      color: 'fg',
      fontSize: 'lg',
      fontWeight: '600',
    },
    display: 'flex',
    flexDirection: 'column',
    gap: '1',
  }),
  fileLink: css({
    color: 'inherit',
    textDecoration: 'none',
    '&:hover': {
      color: 'colorPalette.fg',
      textDecoration: 'underline',
    },
  }),
  detailsLink: css({
    color: 'colorPalette.fg',
    fontSize: 'sm',
    fontWeight: '500',
  }),
  tracking: css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '2',
  }),
  ringText: css({
    fontSize: '10px',
    fontWeight: '600',
  }),
  stop: css({
    display: 'inline-grid',
    placeItems: 'center',
    width: '32px',
    height: '32px',
    border: '0',
    borderRadius: '50%',
    background: 'bg.inverted',
    color: 'fg.inverted',
    cursor: 'pointer',
    transition: 'transform 120ms ease-out',
    '&:hover': {
      transform: 'scale(1.06)',
    },
    '&:focus-visible': {
      outline: 'none',
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
  }),
  charts: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5',
    '@container (min-width: 900px)': {
      gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
    },
  }),
  card: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    minWidth: '0',
    padding: '5',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'sm',
  }),
  usageModel: css({
    display: 'flex',
    flexDirection: 'column',
    overflowWrap: 'anywhere',
    '@container (max-width: 640px)': {
      textAlign: 'end',
    },
  }),
  usageProvider: css({
    color: 'fg.muted',
    fontSize: 'xs',
  }),
  usageTotal: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '3',
  }),
  usageNumber: css({
    minWidth: '10ch',
  }),
  usageBar: css({
    flex: '0 0 96px',
    height: '8px',
    overflow: 'hidden',
    borderRadius: 'full',
    background: 'bg.muted',
    '& span': {
      display: 'block',
      minWidth: '2px',
      height: '100%',
      borderRadius: 'inherit',
      background: 'colorPalette.solid',
    },
  }),
  usageSkeleton: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
  statusCell: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '1',
    maxWidth: '260px',
  }),
}
