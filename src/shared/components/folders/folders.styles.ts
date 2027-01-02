import { css, selector } from '../../../styles/css'

const folderMenuStyle = css({
  position: 'absolute',
  insetInlineEnd: '1',
  opacity: '0',
  transition: 'opacity 120ms ease-out',
  "&:has([data-state='open'])": {
    opacity: '1',
  },
  '@media (hover: none)': {
    opacity: '1',
  },
})

const countStyle = css({
  color: 'fg.muted',
  fontSize: 'xs',
  fontVariantNumeric: 'tabular-nums',
  '@media (hover: none)': {
    visibility: 'hidden',
  },
})

export default {
  nameForm: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
  }),
  moveForm: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '3',
    '& > :not(button)': {
      alignSelf: 'stretch',
    },
  }),
  folderRow: css({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    borderRadius: 'md',
    transition: 'background 120ms ease-out',
    "&[data-drop-target='true']": {
      background: 'colorPalette.subtle',
    },
    '& > a': {
      flex: '1',
      minWidth: '0',
      paddingInlineEnd: '40px',
    },
    ...selector(`&:hover .${folderMenuStyle}`, {
      opacity: '1',
    }),
    ...selector(`&:focus-within .${folderMenuStyle}`, {
      opacity: '1',
    }),
    ...selector(`&:hover .${countStyle}`, {
      visibility: 'hidden',
    }),
    ...selector(`&:focus-within .${countStyle}`, {
      visibility: 'hidden',
    }),
  }),
  folderName: css({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  folderMenu: folderMenuStyle,
  count: countStyle,
  addButton: css({
    marginInlineStart: 'auto',
  }),
  loadProblem: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '1',
    padding: '0 {spacing.3}',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  moveProblem: css({
    margin: '0',
    padding: '{spacing.2} {spacing.3}',
    borderRadius: 'md',
    background: 'red.subtle',
    color: 'red.fg',
    fontSize: 'sm',
  }),
  loadingRow: css({
    padding: '{spacing.1} {spacing.3}',
  }),
}
