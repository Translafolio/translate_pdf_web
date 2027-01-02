import { css } from '../../styles/css'

export default {
  page: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    maxWidth: '760px',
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
  actions: css({
    position: 'sticky',
    bottom: 'calc(-1 * {spacing.8})',
    display: 'flex',
    gap: '2',
    margin: '0 calc(-1 * {spacing.6}) calc(-1 * {spacing.6})',
    padding: '{spacing.4} {spacing.6}',
    borderBlockStart: '1px solid {colors.border}',
    borderRadius: '0 0 {radii.xl} {radii.xl}',
    background: 'bg.panel',
    '@media (max-width: 1023px)': {
      bottom: 'calc(-1 * {spacing.6})',
    },
    '@media (max-width: 767px)': {
      position: 'static',
      margin: '0',
      padding: '{spacing.4} 0 0',
    },
  }),
}
