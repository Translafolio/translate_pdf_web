import AppearanceMenu from '../../styles/AppearanceMenu'
import { Outlet } from '@tanstack/react-router'
import Logo from '../../shared/components/brand/Logo'
import styles from './AuthLayout.styles'

const AuthLayout = () => (
  <main className={styles.page}>
    <header className={styles.header}>
      <Logo size={34} withName />
      <AppearanceMenu />
    </header>
    <Outlet />
  </main>
)

export default AuthLayout
