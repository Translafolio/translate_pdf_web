import type { CSSProperties } from 'react'
import { cx } from '../../utils/cx'
import styles from './Feedback.styles'

export type SkeletonProps = {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  radius?: CSSProperties['borderRadius']
  className?: string
}

/** A placeholder shape. Mark the loading region with aria-busy where it is used. */
const Skeleton = ({ width = '100%', height = 16, radius, className }: SkeletonProps) => (
  <span
    className={cx('skeleton', styles.skeleton, className)}
    style={{ width, height, borderRadius: radius }}
    aria-hidden="true"
  />
)

export default Skeleton
