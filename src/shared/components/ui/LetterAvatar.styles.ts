import { css } from '../../../styles/css'
import type { Tint } from '../../utils/tint'

const sizeStyles = {
  sm: css({
    width: '6',
    height: '6',
    fontSize: 'xs',
  }),
  md: css({
    width: '9',
    height: '9',
    fontSize: 'sm',
  }),
  lg: css({
    width: '12',
    height: '12',
    fontSize: 'md',
  }),
}

const paletteForTint: Record<Tint, string> = {
  sage: 'gray',
  mint: 'teal',
  sand: 'orange',
  lavender: 'purple',
  blush: 'pink',
}

const tintStyles = Object.fromEntries(
  Object.entries(paletteForTint).map(([tint, palette]) => [
    tint,
    css({
      background: `${palette}.subtle`,
      color: `${palette}.fg`,
    }),
  ]),
) as Record<Tint, string>

export default {
  avatar: css({
    position: 'relative',
    display: 'inline-grid',
    placeItems: 'center',
    flexShrink: '0',
    borderRadius: 'full',
    fontWeight: '500',
    lineHeight: '1',
    textTransform: 'uppercase',
  }),
  ...sizeStyles,
  ...tintStyles,
  badge: css({
    position: 'absolute',
    top: '0',
    right: '0',
    width: '28%',
    height: '28%',
    minWidth: '7px',
    minHeight: '7px',
    borderWidth: '2px',
    borderStyle: 'solid',
    borderColor: 'bg.panel',
    borderRadius: 'full',
    background: 'red.solid',
    boxSizing: 'content-box',
    translate: '20% -10%',
  }),
}
