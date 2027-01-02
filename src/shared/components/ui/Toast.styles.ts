import { css, selector } from '../../../styles/css'
import { keyframes } from '@emotion/css'

const toastInFrames = keyframes({
  from: {
    opacity: '0',
    transform: 'translateY(12px) scale(0.98)',
  },
})

const flowFrames = keyframes({
  to: {
    backgroundPosition: '-200% 0',
  },
})

const iconStyle = css({
  display: 'grid',
  gridRow: 'span 2',
  placeItems: 'center',
  width: '36px',
  height: '36px',
  borderRadius: 'md',
  '& svg': {
    width: '18px',
    height: '18px',
  },
})

const bodyStyle = css({
  gridColumn: '2',
  marginTop: '2',
})

const actionsStyle = css({
  gridColumn: '2',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
  marginTop: '3',
})

const stepNameStyle = css({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

const doneStyle = css({
  position: 'absolute',
  insetBlock: '0',
  insetInlineStart: '0',
  borderRadius: 'inherit',
  transition: 'width 220ms ease-out',
  background: 'colorPalette.focusRing',
})

export default {
  region: css({
    position: 'fixed',
    right: '5',
    bottom: '5',
    zIndex: '1700',
    width: 'min(380px, calc(100vw - 2 * {spacing.4}))',
    pointerEvents: 'none',
    '@media (max-width: 767px)': {
      right: '3',
      bottom: 'calc(80px + env(safe-area-inset-bottom))',
      left: '3',
      width: 'auto',
    },
  }),
  list: css({
    maxHeight: 'calc(100dvh - 120px - env(safe-area-inset-bottom))',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    '& > li:empty': { display: 'none' },
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
    margin: '0',
    padding: '0',
    listStyle: 'none',
    '& > li': {
      pointerEvents: 'auto',
    },
  }),
  toast: css({
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'auto 1fr',
    gap: '{spacing.1} {spacing.3}',
    padding: '4',
    paddingInlineEnd: '10',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: '{shadows.lg}, inset 0 0 0 1px {colors.colorPalette.muted}',
    animation: `${toastInFrames} 220ms ease-out`,
    "&[data-controls='true']": {
      paddingInlineEnd: '84px',
    },
    ...selector(`&[data-controls='true'] .${bodyStyle}`, {
      marginInlineEnd: 'calc({spacing.4} - 84px)',
    }),
    ...selector(`&[data-controls='true'] .${actionsStyle}`, {
      marginInlineEnd: 'calc({spacing.4} - 84px)',
    }),
  }),
  icon: iconStyle,
  progress: css({
    ...selector(`& .${iconStyle}`, {
      background: 'blue.subtle',
      color: 'blue.fg',
    }),
  }),
  success: css({
    ...selector(`& .${iconStyle}`, {
      background: 'green.subtle',
      color: 'green.fg',
    }),
  }),
  danger: css({
    ...selector(`& .${iconStyle}`, {
      background: 'red.subtle',
      color: 'red.fg',
    }),
  }),
  neutral: css({
    ...selector(`& .${iconStyle}`, {
      background: 'gray.subtle',
      color: 'gray.fg',
    }),
  }),
  title: css({
    alignSelf: 'center',
    overflow: 'hidden',
    color: 'fg',
    fontWeight: '600',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  description: css({
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  body: bodyStyle,
  actions: actionsStyle,
  controls: css({
    position: 'absolute',
    top: '3',
    right: '3',
    display: 'flex',
    gap: '2px',
  }),
  steps: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(var(--step-count), 1fr)',
    gap: '2',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  step: css({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    gap: '6px',
    minWidth: '0',
    ...selector(`&[data-status='running'] .${stepNameStyle}`, {
      color: 'fg',
      fontWeight: '600',
    }),
    ...selector(`&[data-status='running'] .${doneStyle}`, {
      background:
        'linear-gradient(90deg, {colors.colorPalette.focusRing}, {colors.colorPalette.border}, {colors.colorPalette.focusRing}) 0 0 / 200% 100%',
      animation: `${flowFrames} 1.6s linear infinite`,
    }),
    ...selector(`&[data-status='failed'] .${doneStyle}`, {
      background: 'red.solid',
    }),
    ...selector(`&[data-status='stopped'] .${doneStyle}`, {
      background: 'border.emphasized',
    }),
  }),
  stepLabel: css({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: '0 6px',
    color: 'fg.muted',
    fontSize: 'xs',
  }),
  stepName: stepNameStyle,
  stepCount: css({
    fontWeight: '400',
    fontVariantNumeric: 'tabular-nums',
  }),
  track: css({
    position: 'relative',
    height: '6px',
    overflow: 'hidden',
    borderRadius: 'full',
    background: 'bg.subtle',
  }),
  cached: css({
    position: 'absolute',
    insetBlock: '0',
    insetInlineStart: '0',
    borderRadius: 'inherit',
    transition: 'width 220ms ease-out',
    background: 'colorPalette.muted',
  }),
  done: doneStyle,
  ring: css({
    position: 'relative',
    display: 'inline-grid',
    placeItems: 'center',
    flexShrink: '0',
    '& svg': {
      rotate: '-90deg',
    },
  }),
  ringTrack: css({
    stroke: 'colorPalette.subtle',
  }),
  ringValue: css({
    stroke: 'colorPalette.focusRing',
    transition: 'stroke-dashoffset 220ms ease-out',
  }),
  ringCenter: css({
    position: 'absolute',
    color: 'fg',
    fontSize: 'xs',
    fontWeight: '500',
    fontVariantNumeric: 'tabular-nums',
  }),
}
