import { css } from '../../styles/css'

export default {
  header: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 'min(100%, 440px)',
  }),
  page: css({
    bg: 'bg.subtle',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6',
    minHeight: '100svh',
    padding: '{spacing.8} {spacing.4}',
  }),
  card: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '6',
    width: 'min(100%, 440px)',
    padding: '8',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'sm',
    '@media (max-width: 479px)': {
      padding: '{spacing.6} {spacing.5}',
    },
  }),
  heading: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '1',
  }),
  title: css({
    fontSize: '2xl',
    letterSpacing: '-0.01em',
  }),
  subtitle: css({
    color: 'fg.muted',
  }),
  form: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
  }),
  submit: css({
    marginTop: '2',
  }),
  footer: css({
    color: 'fg.muted',
    textAlign: 'center',
    '& a': {
      fontWeight: '500',
    },
  }),
}
