export type ChartDatum = {
  id: string
  label: string
  /** Readable value, such as "7h 55m". */
  display: string
}

export type ChartDataTableProps = {
  caption: string
  labelHeader: string
  valueHeader: string
  data: ChartDatum[]
}

/** The chart's numbers for screen readers; the drawing itself is hidden from them. */
const ChartDataTable = ({ caption, labelHeader, valueHeader, data }: ChartDataTableProps) => (
  <table className="visually-hidden">
    <caption>{caption}</caption>
    <thead>
      <tr>
        <th scope="col">{labelHeader}</th>
        <th scope="col">{valueHeader}</th>
      </tr>
    </thead>
    <tbody>
      {data.map((datum) => (
        <tr key={datum.id}>
          <th scope="row">{datum.label}</th>
          <td>{datum.display}</td>
        </tr>
      ))}
    </tbody>
  </table>
)

export default ChartDataTable
