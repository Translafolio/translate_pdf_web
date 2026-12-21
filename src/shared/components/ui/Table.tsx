import type { ReactNode } from 'react'
import { cx } from '../../utils/cx'
import styles from './Table.module.css'

export type TableColumn<Row> = {
  id: string
  /** Also labels the cell when rows turn into cards on narrow containers. */
  header: string
  cell: (row: Row) => ReactNode
  align?: 'start' | 'end'
  /** The row's title: bold, and the card heading on narrow containers. */
  primary?: boolean
  /** A row-actions cell: no label, pinned to the card's top right on narrow containers. */
  actions?: boolean
  /** Hides the header text visually, for columns such as actions. */
  hideHeader?: boolean
}

export type TableProps<Row> = {
  caption: string
  columns: TableColumn<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string
  /** Compact tables have few columns, so they stay tables in narrower containers. */
  density?: 'regular' | 'compact'
  className?: string
}

/** A data table that becomes a list of cards when its container is narrow. */
const Table = <Row,>({ caption, columns, rows, getRowKey, density = 'regular', className }: TableProps<Row>) => (
  <div className={cx(styles.wrapper, className)} data-density={density}>
    <table className={styles.table}>
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.id} scope="col" data-align={column.align ?? 'start'}>
              <span className={column.hideHeader ? 'visually-hidden' : undefined}>{column.header}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={getRowKey(row)}>
            {columns.map((column) => (
              <td
                key={column.id}
                data-label={column.header}
                data-align={column.align ?? 'start'}
                data-primary={column.primary ?? false}
                data-actions={column.actions ?? false}
              >
                {column.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export default Table
