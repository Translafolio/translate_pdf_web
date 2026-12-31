import { css } from '../../../styles/css'

export default {
  page: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
    maxWidth: '720px',
  }),
  muted: css({
    margin: '0',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  card: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    padding: '5',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'sm',
    '& h2': {
      margin: '0',
      color: 'fg',
      fontSize: 'lg',
      fontWeight: '600',
    },
  }),
  danger: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    padding: '5',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'inset 0 0 0 1px color-mix(in srgb, {colors.red.solid} 35%, transparent), {shadows.xs}',
    '& h2': {
      margin: '0',
      color: 'red.fg',
      fontSize: 'lg',
      fontWeight: '600',
    },
  }),
  identity: css({
    display: 'flex',
    alignItems: 'center',
    gap: '3',
  }),
  facts: css({
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr)',
    gap: '{spacing.3} {spacing.6}',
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
  row: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    '& p': {
      flex: '1 1 280px',
    },
  }),
  form: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
  }),
}
