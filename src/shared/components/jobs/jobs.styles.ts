import { css } from '../../../styles/css'
import { keyframes } from '@emotion/css'

const pillInFrames = keyframes({
  from: {
    opacity: '0',
    transform: 'scale(0.94)',
  },
})

export default {
  notice: css({
    marginTop: '2',
    color: 'red.fg',
    fontSize: 'xs',
    fontWeight: '500',
  }),
  stepProgress: css({
    marginTop: '1',
  }),
  pill: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    width: 'fit-content',
    maxWidth: '100%',
    marginInlineStart: 'auto',
    padding: '6px {spacing.3} 6px 6px',
    border: '0',
    borderRadius: 'full',
    background: 'bg.panel',
    boxShadow: '{shadows.md}, inset 0 0 0 1px {colors.colorPalette.muted}',
    color: 'fg',
    fontSize: 'sm',
    fontWeight: '500',
    cursor: 'pointer',
    animation: `${pillInFrames} 160ms ease-out`,
    '&:hover': {
      background: 'colorPalette.subtle',
    },
  }),
  pillName: css({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  pillIcon: css({
    display: 'grid',
    flexShrink: '0',
    placeItems: 'center',
    width: '28px',
    height: '28px',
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
    "&[data-tone='neutral']": {
      background: 'gray.subtle',
      color: 'gray.fg',
    },
  }),
  morePill: css({
    paddingInlineStart: '3',
    color: 'colorPalette.fg',
  }),
}
