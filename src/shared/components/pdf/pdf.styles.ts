import { css } from '../../../styles/css'

export default {
  sheet: css({
    position: 'relative',
    flex: 'none',
    overflow: 'hidden',
    borderRadius: 'lg',
    background: 'bg.panel',
    boxShadow: 'md',
    '&[data-failed]': {
      background:
        'repeating-linear-gradient(135deg, transparent 0 10px, {colors.bg.subtle} 10px 20px), {colors.bg.panel}',
    },
  }),
  canvas: css({
    display: 'block',
    width: '100%',
    height: '100%',
  }),
  preview: css({
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
  }),
}
