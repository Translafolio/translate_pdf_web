import { css } from '../../../styles/css'

export default {
  page: css({
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    gap: '5',
  }),
  muted: css({
    color: 'fg.muted',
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
  }),
  breadcrumbName: css({
    display: 'inline-block',
    maxWidth: '32ch',
    overflow: 'hidden',
    color: 'fg',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    verticalAlign: 'bottom',
  }),
  titleRow: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
    marginBlockStart: '2',
  }),
  title: css({
    minWidth: '0',
    fontSize: '3xl',
    overflowWrap: 'anywhere',
    '@media (max-width: 767px)': {
      fontSize: '2xl',
    },
  }),
  titleActions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    marginInlineStart: 'auto',
    '@media (max-width: 767px)': {
      marginInlineStart: '0',
    },
  }),
  failure: css({
    alignItems: 'flex-start',
  }),
  failureActions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
    marginBlockStart: '3',
  }),
  layout: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '5',
    alignItems: 'start',
    '@container (min-width: 900px)': {
      gridTemplateColumns: '320px minmax(0, 1fr)',
    },
  }),
  progress: css({
    order: '-1',
    '@container (min-width: 900px)': {
      order: '0',
    },
  }),
  properties: css({
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr)',
    gap: '{spacing.3} {spacing.5}',
    margin: '0',
    fontSize: 'sm',
    '& dt': {
      color: 'fg.muted',
    },
    '& dd': {
      margin: '0',
      color: 'fg',
      overflowWrap: 'anywhere',
    },
  }),
  text: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '4',
    minWidth: '0',
  }),
  textHeader: css({
    position: 'sticky',
    top: '0',
    zIndex: '1',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    paddingBlock: '2',
    background: 'bg.subtle',
    '& h2': {
      fontSize: 'lg',
    },
    '@media (max-width: 767px)': {
      top: '64px',
    },
  }),
  textActions: css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '2',
  }),
  textPage: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '3',
    padding: '5',
    borderRadius: 'xl',
    background: 'bg.panel',
    boxShadow: 'xs',
    contentVisibility: 'auto',
    containIntrinsicSize: 'auto 320px',
    '@media (max-width: 767px)': {
      padding: '4',
    },
  }),
  textPageHeader: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3',
    minHeight: '32px',
    '& h3': {
      color: 'fg.muted',
      fontSize: 'sm',
      fontWeight: '500',
    },
  }),
  textBody: css({
    maxWidth: '80ch',
    color: 'fg',
    fontSize: 'sm',
    lineHeight: '1.7',
    overflowWrap: 'anywhere',
    textWrap: 'wrap',
    unicodeBidi: 'plaintext',
    whiteSpace: 'pre-wrap',
  }),
  more: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
  }),
}
