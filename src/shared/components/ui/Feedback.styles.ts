import { css } from '../../../styles/css'
import { keyframes } from '@emotion/css'

const shimmerFrames = keyframes({
  from: {
    backgroundPosition: '100% 0',
  },
  to: {
    backgroundPosition: '0 0',
  },
})

export default {
  kbd: css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '20px',
    height: '20px',
    padding: '0 5px',
    borderRadius: '6px',
    background: 'bg.subtle',
    color: 'fg.muted',
    fontFamily: 'inherit',
    fontSize: '11px',
    fontWeight: '500',
    boxShadow: 'inset 0 -1px 0 {colors.border}',
  }),
  skeleton: css({
    display: 'block',
    borderRadius: 'sm',
    background:
      'linear-gradient(90deg, {colors.bg.muted} 0%, {colors.bg.emphasized} 40%, {colors.bg.muted} 80%) 0 0 / 300% 100%',
    animation: `${shimmerFrames} 1.4s ease-in-out infinite`,
  }),
  empty: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3',
    padding: '{spacing.10} {spacing.6}',
    textAlign: 'center',
  }),
  emptyIcon: css({
    display: 'grid',
    placeItems: 'center',
    boxSize: '8',
    marginBottom: '1',
    color: 'fg.muted',
    '& svg': {
      width: '28px',
      height: '28px',
    },
  }),
  emptyTitle: css({
    fontSize: 'md',
  }),
  emptyDescription: css({
    maxWidth: '36ch',
    color: 'fg.muted',
  }),
  emptyAction: css({
    marginTop: '2',
  }),
  alert: css({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '3',
    padding: '{spacing.3} {spacing.4}',
    borderRadius: 'lg',
    '@media (max-width: 520px)': {
      flexWrap: 'wrap',
    },
  }),
  alertIcon: css({
    display: 'inline-flex',
    paddingTop: '1px',
    '& svg': {
      width: '18px',
      height: '18px',
    },
  }),
  alertBody: css({
    flex: '1',
    minWidth: '0',
    '@media (max-width: 520px)': {
      flexBasis: 'calc(100% - 18px - {spacing.3})',
    },
  }),
  alertTitle: css({
    fontWeight: '600',
  }),
  alertText: css({
    color: 'fg',
  }),
  alertAction: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    alignSelf: 'center',
    flexShrink: '0',
    '@media (max-width: 520px)': {
      '&:not(:empty)': {
        flexBasis: '100%',
        paddingInlineStart: 'calc(18px + {spacing.3})',
      },
    },
  }),
  info: css({
    background: 'blue.subtle',
    color: 'blue.fg',
  }),
  success: css({
    background: 'green.subtle',
    color: 'green.fg',
  }),
  warning: css({
    background: 'orange.subtle',
    color: 'orange.fg',
  }),
  danger: css({
    background: 'red.subtle',
    color: 'red.fg',
  }),
  details: css({
    width: '100%',
    minWidth: '0',
    marginTop: '2',
    color: 'fg',
    fontSize: 'sm',
    textAlign: 'start',
    overflowWrap: 'anywhere',
    '& summary': {
      width: 'fit-content',
      cursor: 'pointer',
      fontWeight: '500',
      paddingBlock: '1',
    },
    '& summary:hover': {
      textDecoration: 'underline',
    },
    '& dl': {
      margin: '{spacing.1} 0 0',
      padding: '{spacing.2} {spacing.3}',
      borderRadius: 'sm',
      background: 'bg.panel',
    },
    '& dl > div': {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '{spacing.1} {spacing.3}',
      paddingBlock: '1',
    },
    '& dt': {
      flex: '0 1 6rem',
      color: 'fg.muted',
    },
    '& dd': {
      flex: '1 1 9rem',
      minWidth: '0',
      margin: '0',
    },
  }),
  copyDetails: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '2',
    marginTop: '2',
    '& p': {
      flex: '1 1 14rem',
    },
  }),
}
