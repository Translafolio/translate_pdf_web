import { css } from '../../../styles/css'

export default {
  page: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
  }),
  muted: css({
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  flow: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    transition: 'opacity 160ms ease-out',
    '&[inert]': {
      opacity: '0.6',
    },
  }),
  files: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  fileActions: css({
    display: 'flex',
    flex: 'none',
  }),
  field: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2',
  }),
  fieldLabel: css({
    color: 'fg',
    fontSize: 'sm',
    fontWeight: '500',
  }),
  segments: css({
    alignSelf: 'flex-start',
    maxWidth: '100%',
  }),
  flowActions: css({
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: '2',
  }),
}
