import { css } from '../../../styles/css'
import { keyframes } from '@emotion/css'

const dropInFrames = keyframes({
  from: {
    opacity: '0',
  },
})

export default {
  chipProgress: css({
    display: 'inline-block',
    width: '32px',
    height: '4px',
    marginInlineStart: '2px',
    overflow: 'hidden',
    borderRadius: 'full',
    background: 'bg.panel',
  }),
  chipProgressFill: css({
    display: 'block',
    height: '100%',
    borderRadius: 'inherit',
    background: 'currentcolor',
    transition: 'width 220ms ease-out',
  }),
  nameCell: css({
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    minWidth: '0',
  }),
  fileIcon: css({
    display: 'grid',
    flexShrink: '0',
    placeItems: 'center',
    width: '32px',
    height: '32px',
    borderRadius: 'md',
    background: 'colorPalette.subtle',
    color: 'colorPalette.solid',
    '& svg': {
      width: '16px',
      height: '16px',
    },
  }),
  nameLink: css({
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '500',
    textDecoration: 'none',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    '&:hover': {
      color: 'colorPalette.fg',
      textDecoration: 'underline',
    },
  }),
  muted: css({
    color: 'fg.muted',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  }),
  translatedPages: css({
    color: 'fg',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    '&[data-complete]': {
      color: 'green.fg',
      fontWeight: '500',
    },
  }),
  thumbnail: css({
    position: 'relative',
    display: 'grid',
    placeItems: 'center',
    aspectRatio: '4 / 3',
    overflow: 'hidden',
    borderRadius: 'md',
    background: 'bg.subtle',
    color: 'border.emphasized',
    '& img': {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: 'top',
    },
    '& > svg': {
      width: '28px',
      height: '28px',
    },
  }),
  thumbnailSkeleton: css({
    position: 'absolute',
    inset: '0',
  }),
  dropArea: css({
    position: 'relative',
    minHeight: '100%',
  }),
  dropOverlay: css({
    position: 'absolute',
    inset: '0',
    zIndex: '5',
    display: 'grid',
    placeContent: 'center',
    gap: '2',
    border: '2px dashed {colors.colorPalette.border}',
    borderRadius: 'xl',
    background: 'bg.panel',
    backdropFilter: 'blur(4px)',
    textAlign: 'center',
    pointerEvents: 'none',
    animation: `${dropInFrames} 160ms ease-out`,
    '& svg': {
      justifySelf: 'center',
      width: '32px',
      height: '32px',
      color: 'colorPalette.focusRing',
    },
  }),
  dropTitle: css({
    color: 'fg',
    fontSize: 'lg',
    fontWeight: '600',
  }),
  dropText: css({
    color: 'fg.muted',
  }),
  failureReason: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '{spacing.1} {spacing.3}',
    color: 'red.fg',
    fontSize: 'sm',
    lineHeight: '1.4',
  }),
  failureLink: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    color: 'fg',
    fontWeight: '500',
  }),
}
