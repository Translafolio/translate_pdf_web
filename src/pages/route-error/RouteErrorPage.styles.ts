import { css } from '../../styles/css'

export default {
  page: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3',
    margin: '{spacing.10} auto',
    maxWidth: '440px',
    padding: '6',
    textAlign: 'center',
  }),
  icon: css({
    display: 'grid',
    placeItems: 'center',
    width: '64px',
    height: '64px',
    borderRadius: 'md',
    background: 'bg.panel',
    color: 'red.fg',
    boxShadow: 'md',
    '& svg': {
      width: '28px',
      height: '28px',
    },
  }),
  title: css({
    margin: '{spacing.2} 0 0',
    fontSize: '2xl',
  }),
  text: css({
    margin: '0',
    color: 'fg.muted',
  }),
  actions: css({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '2',
    marginTop: '3',
  }),
}
