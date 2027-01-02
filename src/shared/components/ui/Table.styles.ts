import { css } from '../../../styles/css'

export default {
  wrapper: css({
    container: 'table / inline-size',
    minWidth: '0',
    "&[data-density='compact']": {
      containerName: 'table-compact',
    },
  }),
  table: css({
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 'sm',
    '& th': {
      padding: '0 {spacing.3} {spacing.3}',
      color: 'fg.muted',
      fontSize: 'xs',
      fontWeight: '400',
      textAlign: 'start',
      whiteSpace: 'nowrap',
    },
    '& td': {
      height: '52px',
      padding: '{spacing.2} {spacing.3}',
      borderTop: '1px solid {colors.border}',
      color: 'fg',
      fontVariantNumeric: 'tabular-nums',
    },
    '& tbody tr': {
      transition: 'background-color 120ms ease-out',
    },
    '& tbody tr:hover': {
      background: 'bg.panel',
    },
    "& [data-align='end']": {
      textAlign: 'end',
    },
    "& td[data-primary='true']": {
      color: 'fg',
      fontWeight: '500',
    },
    '& tbody td:first-child': {
      borderRadius: '{radii.md} 0 0 {radii.md}',
    },
    '& tbody td:last-child': {
      borderRadius: '0 {radii.md} {radii.md} 0',
    },
    '@container table (min-width: 641px)': {
      '& td:has(> [data-file-name])': { width: '100%', maxWidth: '0' },
    },
    '@container table-compact (min-width: 421px)': {
      '& td:has(> [data-file-name])': { width: '100%', maxWidth: '0' },
    },
    '@container table (max-width: 640px)': {
      '& thead': {
        position: 'absolute',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        clip: 'rect(0 0 0 0)',
      },
      '& tbody': {
        display: 'flex',
        flexDirection: 'column',
        gap: '2',
      },
      '& tr': {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        gap: '{spacing.1} {spacing.3}',
        padding: '{spacing.3} {spacing.4}',
        borderRadius: 'lg',
        background: 'bg.panel',
        boxShadow: 'xs',
      },
      '& td': {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '3',
        height: 'auto',
        padding: '0',
        border: '0',
        gridColumn: '1 / -1',
      },
      '& td::before': {
        content: 'attr(data-label)',
        color: 'fg.muted',
        fontSize: 'xs',
      },
      "& td[data-primary='true']": {
        gridColumn: '1',
        fontSize: 'sm',
      },
      "& td[data-primary='true']::before": {
        content: 'none',
      },
      "& td[data-actions='true']::before": {
        content: 'none',
      },
      "& td[data-actions='true']": {
        gridColumn: '2',
        gridRow: '1',
      },
    },
    '@container table-compact (max-width: 420px)': {
      '& thead': {
        position: 'absolute',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        clip: 'rect(0 0 0 0)',
      },
      '& tbody': {
        display: 'flex',
        flexDirection: 'column',
        gap: '2',
      },
      '& tr': {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        gap: '{spacing.1} {spacing.3}',
        padding: '{spacing.3} {spacing.4}',
        borderRadius: 'lg',
        background: 'bg.panel',
        boxShadow: 'xs',
      },
      '& td': {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '3',
        height: 'auto',
        padding: '0',
        border: '0',
        gridColumn: '1 / -1',
      },
      '& td::before': {
        content: 'attr(data-label)',
        color: 'fg.muted',
        fontSize: 'xs',
      },
      "& td[data-primary='true']": {
        gridColumn: '1',
        fontSize: 'sm',
      },
      "& td[data-primary='true']::before": {
        content: 'none',
      },
      "& td[data-actions='true']::before": {
        content: 'none',
      },
      "& td[data-actions='true']": {
        gridColumn: '2',
        gridRow: '1',
      },
    },
  }),
}
