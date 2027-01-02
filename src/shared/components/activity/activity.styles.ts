import { css } from '../../../styles/css'

export default {
  list: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  item: css({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '3',
    padding: '3',
    borderRadius: 'lg',
    background: 'bg.panel',
    boxShadow: 'xs',
  }),
  icon: css({
    display: 'grid',
    flexShrink: '0',
    placeItems: 'center',
    width: '32px',
    height: '32px',
    borderRadius: 'full',
    '& svg': {
      width: '16px',
      height: '16px',
    },
    "&[data-tone='success']": {
      background: 'green.subtle',
      color: 'green.fg',
    },
    "&[data-tone='danger']": {
      background: 'red.subtle',
      color: 'red.fg',
    },
    "&[data-tone='info']": {
      background: 'blue.subtle',
      color: 'blue.fg',
    },
    "&[data-tone='neutral']": {
      background: 'gray.subtle',
      color: 'gray.fg',
    },
  }),
  text: css({
    display: 'flex',
    flexDirection: 'column',
    minWidth: '0',
    fontSize: 'sm',
  }),
  name: css({
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '500',
    textDecoration: 'none',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    '&:is(a):hover': {
      color: 'colorPalette.fg',
      textDecoration: 'underline',
    },
  }),
  summary: css({
    color: 'fg',
    textDecoration: 'none',
    '&:is(a):hover': {
      color: 'colorPalette.fg',
      textDecoration: 'underline',
    },
  }),
  time: css({
    color: 'fg.muted',
    fontSize: 'xs',
  }),
}
