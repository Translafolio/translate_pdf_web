import type { CSSProperties } from 'react'
import styles from './Chart.module.css'
import ChartDataTable, { type ChartDatum } from './ChartDataTable'

export type BarDatum = ChartDatum & { value: number }

export type BarChartProps = {
  /** Describes the chart for screen readers, such as "Pages translated per day". */
  caption: string
  labelHeader: string
  valueHeader: string
  data: BarDatum[]
  /** The emphasized bar, such as today. Others draw as a marker line (image 10). */
  highlightId?: string
  height?: number
}

/** Room above the tallest bar for its value label. */
const HEADROOM = 1.3

const toPercent = (value: number, max: number) => `${max > 0 ? (value / max) * 100 : 0}%`

const BarChart = ({ caption, labelHeader, valueHeader, data, highlightId, height = 200 }: BarChartProps) => {
  const max = Math.max(...data.map((datum) => datum.value), 0) * HEADROOM
  return (
    <figure className={styles.figure}>
      <div
        className={styles.bars}
        style={{ '--bar-count': data.length, '--chart-height': `${height}px` } as CSSProperties}
        aria-hidden="true"
      >
        {data.map((datum) => {
          const isHighlighted = datum.id === highlightId
          const level = toPercent(datum.value, max)
          return (
            <div key={datum.id} className={styles.barColumn} data-highlighted={isHighlighted}>
              <div className={styles.barPlot}>
                {isHighlighted ? (
                  <span className={styles.barFill} style={{ height: level }} />
                ) : (
                  <span className={styles.barLine} style={{ bottom: level }} />
                )}
                <span className={styles.barValue} style={{ bottom: level }}>
                  {datum.display}
                </span>
              </div>
              <span className={styles.barLabel}>{datum.label}</span>
            </div>
          )
        })}
      </div>
      <ChartDataTable caption={caption} labelHeader={labelHeader} valueHeader={valueHeader} data={data} />
    </figure>
  )
}

export default BarChart
