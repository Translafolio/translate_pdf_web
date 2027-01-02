import { css } from '../../../styles/css'
import { keyframes } from '@emotion/css'

const workingFrames = keyframes({
  to: {
    backgroundPosition: '-200% 0',
  },
})

export default {
  file: css({
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    padding: '{spacing.2} {spacing.3}',
    borderRadius: 'lg',
    background: 'bg.muted',
  }),
  fileIcon: css({
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: '36px',
    height: '36px',
    borderRadius: 'md',
    background: 'colorPalette.subtle',
    color: 'colorPalette.fg',
    '& svg': {
      width: '18px',
      height: '18px',
    },
  }),
  fileText: css({
    display: 'flex',
    flex: '1',
    flexDirection: 'column',
    minWidth: '0',
  }),
  fileName: css({
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '500',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  fileMeta: css({
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  move: css({
    "&[aria-disabled='true']": {
      opacity: '0.35',
      cursor: 'default',
    },
  }),
  progress: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
  progressText: css({
    display: 'flex',
    justifyContent: 'space-between',
    color: 'fg',
    fontSize: 'sm',
    fontVariantNumeric: 'tabular-nums',
  }),
  track: css({
    height: '6px',
    overflow: 'hidden',
    borderRadius: 'full',
    background: 'colorPalette.subtle',
  }),
  bar: css({
    height: '100%',
    borderRadius: 'inherit',
    background: 'colorPalette.focusRing',
    transition: 'width 220ms ease-out',
    "&[data-working='true']": {
      background:
        'linear-gradient(90deg, {colors.colorPalette.focusRing}, {colors.colorPalette.emphasized}, {colors.colorPalette.focusRing}) 0 0 / 200% 100%',
      animation: `${workingFrames} 1.6s linear infinite`,
    },
  }),
  result: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    '&:focus': {
      outline: 'none',
      boxShadow: 'none',
    },
  }),
  resultTitle: css({
    display: 'flex',
    alignItems: 'center',
    gap: '2',
    fontSize: 'md',
    '& svg': {
      flex: 'none',
      width: '20px',
      height: '20px',
      color: 'green.fg',
    },
  }),
  note: css({
    margin: '{spacing.1} 0 0',
    color: 'fg.muted',
  }),
  actions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    '@media (max-width: 520px)': {
      flexDirection: 'column',
    },
  }),
  footer: css({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: '2',
  }),
}
