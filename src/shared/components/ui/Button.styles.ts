import { keyframes } from '@emotion/css'
import { css } from '../../../styles/css'

const spinFrames = keyframes({
  to: {
    transform: 'rotate(1turn)',
  },
})

const iconOnly = css({
  width: 'var(--button-height)',
  '&&': { padding: '0' },
})

const primary = css({
  _dark: { bg: 'colorPalette.200', color: 'gray.950', _hover: { bg: 'colorPalette.300' } },
  background: 'colorPalette.700',
  color: 'white',
  _hover: {
    background: 'colorPalette.800',
  },
})

export default {
  button: css({
    '--button-height': '{spacing.10}',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    height: 'var(--button-height)',
    paddingInline: '4',
    borderWidth: '0',
    borderRadius: 'md',
    fontSize: 'sm',
    fontWeight: '500',
    lineHeight: '1',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    userSelect: 'none',
    cursor: 'pointer',
    transition: 'background-color 180ms ease, box-shadow 180ms ease, transform 120ms ease',
    _active: {
      transform: 'scale(0.97)',
    },
    _disabled: {
      opacity: '0.55',
      cursor: 'not-allowed',
      transform: 'none',
    },
    _focusVisible: {
      outline: '2px solid {colors.colorPalette.focusRing}',
      outlineOffset: '2px',
    },
  }),
  sm: css({
    '--button-height': '{spacing.8}',
    paddingInline: '3',
    fontSize: 'xs',
  }),
  lg: css({
    '--button-height': '{spacing.12}',
    paddingInline: '5',
    fontSize: 'md',
  }),
  iconOnly,
  fullWidth: css({
    width: '100%',
  }),
  primary,
  secondary: css({
    background: 'bg.muted',
    color: 'fg',
    _hover: {
      background: 'bg.emphasized',
    },
  }),
  ghost: css({
    background: 'transparent',
    color: 'fg',
    _hover: {
      background: 'bg.subtle',
    },
  }),
  inverse: css({
    background: 'bg.inverted',
    color: 'fg.inverted',
    boxShadow: 'sm',
  }),
  ai: primary,
  danger: css({
    background: 'red.subtle',
    color: 'red.fg',
    _hover: {
      background: 'red.muted',
    },
  }),
  icon: css({
    display: 'inline-flex',
    flexShrink: '0',
    '& svg': {
      width: '1.15em',
      height: '1.15em',
    },
  }),
  iconOnlyIcon: css({
    '& svg': {
      width: '18px',
      height: '18px',
    },
  }),
  spinner: css({
    width: '1em',
    height: '1em',
    border: '2px solid currentColor',
    borderRightColor: 'transparent',
    borderRadius: 'full',
    animation: `${spinFrames} 700ms linear infinite`,
  }),
}
