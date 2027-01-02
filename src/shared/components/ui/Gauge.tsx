import styles from './Chart.styles'

export type GaugeSegment = {
  id: string
  label: string
  value: number
  /** Readable value for the legend, such as "2.8 GB". */
  display: string
  /** A CSS color, usually a token such as var(--chakra-colors-color-palette-solid). */
  color: string
}

export type GaugeProps = {
  segments: GaugeSegment[]
  /** The full scale of the arc. */
  max: number
  centerValue: string
  centerCaption?: string
}

const SIZE = 240
const STROKE = 18
const RADIUS = (SIZE - STROKE) / 2
const CENTER_X = SIZE / 2
const CENTER_Y = SIZE / 2
/** Space between segments, as a share of the arc, so rounded caps don't touch. */
const GAP = (STROKE + 6) / (Math.PI * RADIUS)

const pointAt = (share: number) => {
  const angle = Math.PI * (1 - share)
  return `${CENTER_X + RADIUS * Math.cos(angle)} ${CENTER_Y - RADIUS * Math.sin(angle)}`
}

const arcPath = (from: number, to: number) => `M ${pointAt(from)} A ${RADIUS} ${RADIUS} 0 0 1 ${pointAt(to)}`

type Arc = GaugeSegment & { from: number; to: number }

const toArcs = (segments: GaugeSegment[], max: number): Arc[] => {
  const arcs: Arc[] = []
  let start = 0
  for (const segment of segments) {
    const end = Math.min(1, start + (max > 0 ? segment.value / max : 0))
    const from = start + (start > 0 ? GAP / 2 : 0)
    const to = end - GAP / 2
    if (to > from) arcs.push({ ...segment, from, to })
    start = end
  }
  return arcs
}

/** A semicircle split by category, with its legend (image 5). */
const Gauge = ({ segments, max, centerValue, centerCaption }: GaugeProps) => (
  <div className={styles.figure}>
    <div className={styles.gauge}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE / 2 + STROKE / 2}`} aria-hidden="true">
        <path className={styles.gaugeTrack} d={arcPath(0, 1)} fill="none" strokeWidth={STROKE} strokeLinecap="round" />
        {toArcs(segments, max).map((arc) => (
          <path
            key={arc.id}
            d={arcPath(arc.from, arc.to)}
            fill="none"
            stroke={arc.color}
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div className={styles.gaugeCenter}>
        <span className={styles.gaugeValue}>{centerValue}</span>
        {centerCaption ? <span className={styles.gaugeCaption}>{centerCaption}</span> : null}
      </div>
    </div>
    <ul className={styles.legend}>
      {segments.map((segment) => (
        <li key={segment.id} className={styles.legendItem}>
          <span className={styles.legendDot} style={{ background: segment.color }} aria-hidden="true" />
          {segment.label}
          <span className={styles.legendValue}>{segment.display}</span>
        </li>
      ))}
    </ul>
  </div>
)

export default Gauge
