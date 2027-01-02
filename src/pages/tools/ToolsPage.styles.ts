import { css } from '../../styles/css'

export default {
  page: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
  }),
  grid: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '4',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  tool: css({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    padding: '5',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'xs',
    transition: 'transform 160ms ease-out, box-shadow 160ms ease-out',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: 'md',
    },
    '&:focus-within': {
      transform: 'translateY(-2px)',
      boxShadow: 'md',
    },
    '@media (prefers-reduced-motion: reduce)': {
      '&:hover': {
        transform: 'none',
      },
      '&:focus-within': {
        transform: 'none',
      },
    },
  }),
  toolIcon: css({
    display: 'grid',
    placeItems: 'center',
    width: '44px',
    height: '44px',
    marginBottom: '2',
    borderRadius: 'lg',
    background: 'colorPalette.subtle',
    color: 'colorPalette.solid',
    '& svg': {
      width: '22px',
      height: '22px',
    },
  }),
  toolTitle: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '2',
    color: 'fg',
    fontWeight: '600',
  }),
  toolText: css({
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  toolAction: css({
    position: 'absolute',
    inset: '0',
    padding: '0',
    border: '0',
    borderRadius: 'inherit',
    background: 'none',
    cursor: 'pointer',
    '&:focus-visible': {
      outline: 'none',
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
  }),
}
