import { useId, useState, type CSSProperties, type PointerEvent } from 'react'
import styles from './Chart.styles'
import ChartDataTable, { type ChartDatum } from './ChartDataTable'

export type AreaDatum = ChartDatum & { value: number }

export type AreaChartProps = {
  caption: string
  labelHeader: string
  valueHeader: string
  data: AreaDatum[]
  /** The point marked when the pointer is elsewhere, such as the latest one. */
  highlightId?: string
  /** Number of horizontal grid lines. */
  ticks?: number
  height?: number
}

type Point = { x: number; y: number }

/** About this many x-axis labels fit; the others stay as empty slots. */
const MAX_X_LABELS = 7

const niceMax = (value: number) => {
  if (value <= 0) return 1
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return Math.ceil(value / magnitude) * magnitude
}

/** Catmull-Rom through every point, as cubic Béziers, kept inside the plot. */
const smoothPath = (points: Point[]) => {
  if (points.length === 0) return ''
  const clampY = (y: number) => Math.min(100, Math.max(0, y))
  let path = `M ${points[0].x} ${points[0].y}`
  for (let index = 0; index < points.length - 1; index++) {
    const previous = points[index - 1] ?? points[index]
    const current = points[index]
    const next = points[index + 1]
    const afterNext = points[index + 2] ?? next
    const control1 = { x: current.x + (next.x - previous.x) / 6, y: clampY(current.y + (next.y - previous.y) / 6) }
    const control2 = { x: next.x - (afterNext.x - current.x) / 6, y: clampY(next.y - (afterNext.y - current.y) / 6) }
    path += ` C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${next.x} ${next.y}`
  }
  return path
}

const AreaChart = ({
  caption,
  labelHeader,
  valueHeader,
  data,
  highlightId,
  ticks = 3,
  height = 200,
}: AreaChartProps) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const gradientId = `area-${useId().replace(/[^\w-]/g, '')}`
  const yMax = niceMax(Math.max(...data.map((datum) => datum.value), 0))
  const points = data.map((datum, index) => ({
    x: data.length > 1 ? (index / (data.length - 1)) * 100 : 50,
    y: 100 - (datum.value / yMax) * 100,
  }))
  const line = smoothPath(points)
  const area = points.length > 0 ? `${line} L 100 100 L 0 100 Z` : ''
  const labelStep = Math.max(1, Math.ceil(data.length / MAX_X_LABELS))
  const highlightIndex = data.findIndex((datum) => datum.id === highlightId)
  const activeIndex = hoverIndex ?? (highlightIndex >= 0 ? highlightIndex : null)
  const activePoint = activeIndex === null ? null : points[activeIndex]
  // Whole numbers: a low maximum has fewer of them than grid lines.
  const tickCount = Math.max(1, Math.min(ticks, Math.floor(yMax)))
  const tickValues = Array.from({ length: tickCount + 1 }, (_, index) =>
    Math.round((yMax / tickCount) * (tickCount - index)),
  )

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (data.length === 0) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const share = (event.clientX - bounds.left) / bounds.width
    setHoverIndex(Math.round(Math.min(1, Math.max(0, share)) * (data.length - 1)))
  }

  return (
    <figure className={styles.figure}>
      <div className={styles.area} style={{ '--chart-height': `${height}px` } as CSSProperties} aria-hidden="true">
        <div className={styles.yAxis}>
          {tickValues.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
        <div className={styles.plot} onPointerMove={handlePointerMove} onPointerLeave={() => setHoverIndex(null)}>
          <div className={styles.gridLines}>
            {tickValues.map((tick) => (
              <span key={tick} className={styles.gridLine} />
            ))}
          </div>
          <svg className={styles.plotSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chakra-colors-color-palette-border)" stopOpacity="0.55" />
                <stop offset="100%" stopColor="var(--chakra-colors-color-palette-border)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gradientId})`} />
            <path d={line} className={styles.areaLine} vectorEffect="non-scaling-stroke" />
          </svg>
          {activePoint && activeIndex !== null ? (
            <>
              <span className={styles.guide} style={{ left: `${activePoint.x}%`, top: `${activePoint.y}%` }} />
              <span className={styles.point} style={{ left: `${activePoint.x}%`, top: `${activePoint.y}%` }} />
              <span className={styles.bubble} style={{ left: `${activePoint.x}%`, top: `${activePoint.y}%` }}>
                {data[activeIndex].display}
              </span>
            </>
          ) : null}
        </div>
        <div className={styles.xAxis}>
          {data.map((datum, index) => (
            <span key={datum.id}>{index % labelStep === 0 || index === data.length - 1 ? datum.label : ''}</span>
          ))}
        </div>
      </div>
      <ChartDataTable caption={caption} labelHeader={labelHeader} valueHeader={valueHeader} data={data} />
    </figure>
  )
}

export default AreaChart
