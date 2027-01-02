import { css } from '../../../styles/css'

export default {
  card: css({
    borderRadius: 'lg',
    background: 'bg.subtle',
  }),
  padded: css({
    padding: '4',
  }),
  interactive: css({
    transition: 'transform 180ms ease, box-shadow 180ms ease',
    _hover: {
      transform: 'translateY(-2px)',
      boxShadow: 'md',
    },
    _focusWithin: {
      transform: 'translateY(-2px)',
      boxShadow: 'md',
    },
  }),
  panel: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    padding: '5',
    borderRadius: 'lg',
    background: 'bg.subtle',
    minWidth: '0',
  }),
  panelHeader: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    minHeight: '8',
  }),
  panelTitle: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    margin: '0',
    fontSize: 'md',
    fontWeight: '500',
  }),
  panelActions: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
  }),
}
