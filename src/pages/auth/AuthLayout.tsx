import { Outlet } from '@tanstack/react-router'
import Logo from '../../shared/components/brand/Logo'
import styles from './AuthLayout.module.css'

/** Signed-out pages: one bubble card on the backdrop. */
const AuthLayout = () => (
  <main className={styles.page}>
    <Logo size={40} withName />
    <Outlet />
  </main>
)

export default AuthLayout
