import { css, selector } from '../../styles/css'
import { keyframes } from '@emotion/css'

const spinFrames = keyframes({
  to: {
    transform: 'rotate(1turn)',
  },
})

const blockSourceStyle = css({
  display: 'none',
  margin: '0 0 {spacing.1}',
  color: 'fg.muted',
  fontSize: 'xs',
  whiteSpace: 'pre-wrap',
})

const blockTextStyle = css({
  display: 'block',
  width: '100%',
  minHeight: '1.6em',
  padding: '0',
  border: '0',
  background: 'transparent',
  color: 'fg',
  font: 'inherit',
  fontSize: 'sm',
  lineHeight: '1.6',
  resize: 'none',
  fieldSizing: 'content',
  '&:focus': {
    outline: 'none',
  },
  "&[aria-invalid='true']": {
    minHeight: '1.6em',
  },
})

const blockToolbarStyle = css({
  display: 'flex',
  overflow: 'hidden',
  maxHeight: '0',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '1',
  marginBlockStart: '2',
})

export default {
  page: css({
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
    maxWidth: '1100px',
  }),
  visuallyHidden: css({
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  }),
  muted: css({
    margin: '0',
    color: 'fg.muted',
    fontSize: 'sm',
  }),
  errorText: css({
    color: 'red.fg',
    fontSize: 'sm',
  }),
  breadcrumb: css({
    '& ol': {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '1',
      margin: '0',
      padding: '0',
      listStyle: 'none',
      color: 'fg.muted',
      fontSize: 'sm',
    },
    '& li:not(:last-child)::after': {
      content: "'/'",
      marginInlineStart: '1',
      color: 'border.emphasized',
    },
    '& a': {
      color: 'inherit',
      textDecoration: 'none',
    },
    '& a:hover': {
      color: 'colorPalette.fg',
      textDecoration: 'underline',
    },
    "& [aria-current='page']": {
      display: 'inline-block',
      maxWidth: '32ch',
      overflow: 'hidden',
      color: 'fg',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      verticalAlign: 'bottom',
    },
  }),
  titleRow: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
    marginBlockStart: '2',
  }),
  title: css({
    margin: '0',
    minWidth: '0',
    color: 'fg',
    fontSize: '3xl',
    fontWeight: '600',
    overflowWrap: 'anywhere',
  }),
  titleActions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    marginInlineStart: 'auto',
  }),
  summary: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5',
    '@container (min-width: 720px)': {
      gridTemplateColumns: 'minmax(0, 1fr) 220px',
      alignItems: 'start',
    },
  }),
  properties: css({
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr)',
    gap: '{spacing.3} {spacing.6}',
    margin: '0',
    fontSize: 'sm',
    '& dt': {
      color: 'fg.muted',
    },
    '& dd': {
      margin: '0',
      color: 'fg',
    },
  }),
  folderProperty: css({
    display: 'inline-flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
  }),
  folderLink: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2',
    color: 'inherit',
    textDecoration: 'none',
    '&:hover': {
      color: 'colorPalette.fg',
    },
  }),
  previewCard: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
    padding: '3',
    borderRadius: 'xl',
    background: 'bg.muted',
  }),
  previewThumbnail: css({
    aspectRatio: '3 / 4',
    borderRadius: 'lg',
  }),
  section: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
  }),
  sectionHeader: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    '& h2': {
      margin: '0',
      color: 'fg',
      fontSize: 'lg',
      fontWeight: '600',
    },
  }),
  runs: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    margin: '0',
    padding: '0',
    listStyle: 'none',
  }),
  runRow: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
    padding: '{spacing.3} {spacing.4}',
    borderRadius: 'lg',
    background: 'bg.panel',
    boxShadow: 'xs',
  }),
  runMeta: css({
    display: 'flex',
    flex: '1 1 220px',
    flexDirection: 'column',
    gap: '2px',
    minWidth: '0',
  }),
  runLanguages: css({
    color: 'fg',
    fontWeight: '500',
  }),
  runActions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1',
  }),
  editor: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    padding: '5',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'sm',
  }),
  saveState: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2',
    color: 'fg.muted',
    fontSize: 'sm',
    "&[data-tone='success']": {
      color: 'green.fg',
    },
    "&[data-tone='danger']": {
      color: 'red.fg',
    },
  }),
  linkButton: css({
    padding: '0',
    border: '0',
    background: 'none',
    color: 'colorPalette.fg',
    font: 'inherit',
    fontWeight: '500',
    textDecoration: 'underline',
    cursor: 'pointer',
  }),
  spin: css({
    animation: `${spinFrames} 900ms linear infinite`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  }),
  editorPage: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
  pageDivider: css({
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    marginBlock: '2',
    color: 'fg.muted',
    '&::after': {
      content: "''",
      flex: '1',
      height: '1px',
      background: 'border',
    },
    '& h3': {
      margin: '0',
      fontSize: 'xs',
      fontWeight: '600',
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
    },
  }),
  blockSkeletons: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
  blocks: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
  }),
  block: css({
    position: 'relative',
    padding: '{spacing.2} {spacing.3}',
    borderRadius: 'lg',
    transition: 'background-color 120ms ease-out',
    '&:hover': {
      background: 'bg.muted',
    },
    '&:focus-within': {
      background: 'bg.muted',
    },
    ...selector(`&:hover .${blockSourceStyle}`, {
      display: 'block',
    }),
    ...selector(`&:focus-within .${blockSourceStyle}`, {
      display: 'block',
    }),
    ...selector(`&:has(.${blockTextStyle}:focus-visible)`, {
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    }),
    ...selector(`&:is(:hover, :focus-within) .${blockToolbarStyle}`, {
      maxHeight: 'none',
      overflow: 'visible',
    }),
  }),
  blockSource: blockSourceStyle,
  blockBody: css({
    position: 'relative',
  }),
  editedDot: css({
    position: 'absolute',
    insetBlockStart: '0.6em',
    insetInlineStart: 'calc(-1 * {spacing.3} + 3px)',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'colorPalette.fg',
  }),
  blockText: blockTextStyle,
  blockToolbar: blockToolbarStyle,
  toolbarButton: css({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    minHeight: '28px',
    padding: '0 {spacing.2}',
    border: '0',
    borderRadius: 'full',
    background: 'bg.muted',
    color: 'fg',
    font: 'inherit',
    fontSize: 'xs',
    cursor: 'pointer',
    '&:hover': {
      background: 'colorPalette.subtle',
    },
    '&:focus-visible': {
      outline: 'none',
      boxShadow: '0 0 0 2px {colors.bg.panel}, 0 0 0 4px {colors.colorPalette.focusRing}',
    },
  }),
  blockHint: css({
    margin: '{spacing.1} 0 0',
    color: 'red.fg',
    fontSize: 'xs',
  }),
  updateBar: css({
    position: 'sticky',
    insetBlockEnd: '4',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    padding: '{spacing.2} {spacing.2} {spacing.2} {spacing.4}',
    borderRadius: 'full',
    background: 'bg.inverted',
    boxShadow: 'lg',
    color: 'fg.inverted',
  }),
  updateText: css({
    fontSize: 'sm',
  }),
  footer: css({
    color: 'fg.muted',
    fontSize: 'xs',
  }),
}
