import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Menu as MenuIcon } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { validateDocumentsSearch, type DocumentsSearch } from '../../../app/searchParams'
import { SHELL_LABELS } from '../../constants/shellLabels'
import { useHotkey } from '../../hooks/useHotkey'
import AppearanceMenu from '../../../styles/AppearanceMenu'
import Logo from '../brand/Logo'
import IconButton from '../ui/IconButton'
import SearchField from '../ui/SearchField'
import AccountMenu from './AccountMenu'
import styles from './shellStyles'
import NotificationsButton from './NotificationsButton'

export type TopBarProps = {
  /** Shown on narrow screens, where the rail is gone. */
  onOpenMenu?: () => void
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent)
const DOCUMENTS_PATH = '/documents'

const TopBar = ({ onOpenMenu }: TopBarProps) => {
  const navigate = useNavigate()
  const searchRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  // On the documents page the field filters live through `?q`; elsewhere Enter opens that page.
  const documentsQuery = useRouterState({
    select: (state) =>
      state.location.pathname === DOCUMENTS_PATH ? ((state.location.search as DocumentsSearch).q ?? '') : null,
  })
  const value = documentsQuery ?? query
  const shortcut = isMac() ? '⌘K' : 'Ctrl K'

  useHotkey('k', () => searchRef.current?.focus())

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    if (documentsQuery === null) {
      setQuery(next)
      return
    }
    navigate({
      to: DOCUMENTS_PATH,
      search: (previous) => ({ ...validateDocumentsSearch(previous), q: next || undefined }),
      replace: true,
    })
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = value.trim() || undefined
    setQuery('')
    // Already on the page: keep its other filters.
    if (documentsQuery !== null)
      navigate({ to: DOCUMENTS_PATH, search: (previous) => ({ ...validateDocumentsSearch(previous), q }) })
    else navigate({ to: DOCUMENTS_PATH, search: { q } })
  }

  return (
    <header className={styles.topBar}>
      {onOpenMenu ? <IconButton label={SHELL_LABELS.openMenu} icon={<MenuIcon />} onClick={onOpenMenu} /> : null}
      {onOpenMenu ? (
        <Link to="/" className={styles.mobileLogo}>
          <Logo size={30} />
        </Link>
      ) : null}
      <form role="search" className={styles.searchForm} onSubmit={handleSearch}>
        <SearchField
          ref={searchRef}
          label={SHELL_LABELS.search}
          placeholder={SHELL_LABELS.searchPlaceholder}
          shortcut={shortcut}
          value={value}
          onChange={handleChange}
        />
      </form>
      <div className={styles.topBarActions}>
        <AppearanceMenu />
        <NotificationsButton />
        <AccountMenu />
      </div>
    </header>
  )
}

export default TopBar
