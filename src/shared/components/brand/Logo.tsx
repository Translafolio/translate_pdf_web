import { APP_NAME } from '../../constants/app'
import { css } from '../../../styles/css'

const logoStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2',
  color: 'fg',
  fontSize: 'lg',
  fontWeight: 'bold',
  letterSpacing: '-0.04em',
  whiteSpace: 'nowrap',
})
const markStyle = css({ flexShrink: 0 })

export type LogoProps = {
  size?: number
  /** Show the product name next to the mark. */
  withName?: boolean
}

/** A folded page and forward stroke make the product mark. */
const Logo = ({ size = 32, withName = false }: LogoProps) => {
  return (
    <span className={logoStyle}>
      <svg
        className={markStyle}
        width={size}
        height={size}
        viewBox="0 0 40 40"
        role="img"
        aria-label={withName ? undefined : APP_NAME}
        aria-hidden={withName ? true : undefined}
      >
        <rect width="40" height="40" rx="12" fill="#0D766D" />
        <path d="M11 10h12l6 6v14H11z" fill="none" stroke="white" strokeWidth="2.3" strokeLinejoin="round" />
        <path d="M23 10v6h6" fill="none" stroke="white" strokeWidth="2.3" strokeLinejoin="round" />
        <path
          d="m15 24 3.5 3.5L25 20"
          fill="none"
          stroke="#A9F2D2"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withName ? APP_NAME : null}
    </span>
  )
}

export default Logo
