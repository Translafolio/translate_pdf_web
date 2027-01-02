import { css } from '../../../styles/css'
import type { Tint } from '../../utils/tint'

export type ChipTone = 'info' | 'success' | 'warning' | 'neutral' | 'danger'

const paletteForTone: Record<ChipTone | Tint, string> = {
  info: 'blue',
  success: 'green',
  warning: 'orange',
  neutral: 'gray',
  danger: 'red',
  sage: 'gray',
  mint: 'teal',
  sand: 'orange',
  lavender: 'purple',
  blush: 'pink',
}

const toneStyles = Object.fromEntries(
  Object.entries(paletteForTone).map(([tone, palette]) => [
    tone,
    css({
      background: `${palette}.subtle`,
      color: `${palette}.fg`,
    }),
  ]),
) as Record<ChipTone | Tint, string>

export default {
  chip: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1.5',
    height: '6',
    paddingInline: '2.5',
    borderRadius: 'full',
    fontSize: 'xs',
    fontWeight: '500',
    lineHeight: '1',
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
  }),
  sm: css({
    height: '5',
    paddingInline: '2',
  }),
  square: css({
    borderRadius: 'sm',
  }),
  dot: css({
    width: '1.5',
    height: '1.5',
    borderRadius: 'full',
    background: 'currentColor',
  }),
  icon: css({
    display: 'inline-flex',
    '& svg': {
      width: '12px',
      height: '12px',
    },
  }),
  ...toneStyles,
}
