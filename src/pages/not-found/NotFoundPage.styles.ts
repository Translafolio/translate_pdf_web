import { css } from '../../styles/css'
import { keyframes } from '@emotion/css'

const riseFrames = keyframes({
  from: {
    opacity: '0',
    transform: 'translateY(12px) scale(0.98)',
  },
})

export default {
  page: css({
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
    alignItems: 'center',
    gap: '3',
    width: 'min(100%, 440px)',
    padding: '8',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: '{shadows.lg}, 0 0 0 12px {colors.bg.subtle}',
    textAlign: 'center',
    animation: `${riseFrames} 220ms ease-out`,
  }),
  icon: css({
    display: 'grid',
    placeItems: 'center',
    width: '56px',
    height: '56px',
    borderRadius: 'xl',
    background: 'colorPalette.subtle',
    color: 'colorPalette.solid',
    '& svg': {
      width: '28px',
      height: '28px',
    },
  }),
  title: css({
    margin: '{spacing.2} 0 0',
    fontSize: '2xl',
    letterSpacing: '-0.01em',
  }),
  text: css({
    margin: '0 0 {spacing.3}',
    color: 'fg.muted',
  }),
}
