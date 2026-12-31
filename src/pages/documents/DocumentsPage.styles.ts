import { css } from '../../styles/css'

export default {
  toolbar: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
    marginBottom: '4',
  }),
  query: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    color: 'fg',
    fontWeight: '500',
  }),
  count: css({
    marginInlineStart: 'auto',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  content: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
  }),
  footer: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '3',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  skeletonRows: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
  }),
}
