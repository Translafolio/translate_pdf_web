import { useNavigate, useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import type { DashboardPeriod } from '../../app/searchParams'
import PdfDropArea from '../../shared/components/documents/PdfDropArea'
import PageHeader from '../../shared/components/layout/PageHeader'
import NewTranslationLink from '../../shared/components/translate/NewTranslationLink'
import Select from '../../shared/components/ui/Select'
import Skeleton from '../../shared/components/ui/Skeleton'
import { useCurrentUser } from '../../shared/hooks/useCurrentUser'
import { useFilePages } from '../../shared/hooks/useFiles'
import ActivityFeed from './components/ActivityFeed'
import DashboardLibrary from './components/DashboardLibrary'
import QuickActions from './components/QuickActions'
import StorageOverview from './components/StorageOverview'
import { DASHBOARD_COPY, DEFAULT_PERIOD, PERIOD_OPTIONS } from './constants/dashboardCopy'
import styles from './DashboardPage.module.css'
import { greetingFor } from './utils/greeting'

const GREETING_SKELETON_WIDTH = 320
const GREETING_SKELETON_HEIGHT = 40

/** Home (images 1, 0, 5; PLAN.md §5.1). Dropping a PDF anywhere opens the translate page with it. */
const DashboardPage = () => {
  const { data: user, isPending: userPending } = useCurrentUser()
  const [greeting] = useState(() => greetingFor(new Date()))
  const { period = DEFAULT_PERIOD } = useSearch({ from: '/app/' })
  const navigate = useNavigate({ from: '/' })
  // The documents page's first page, so both share one cache entry.
  const pages = useFilePages()
  const files = pages.data?.pages[0].items

  const title = user ? `${greeting}, ${user.username}!` : `${greeting}!`

  const choosePeriod = (value: string) => {
    navigate({ search: { period: value === DEFAULT_PERIOD ? undefined : (value as DashboardPeriod) }, replace: true })
  }

  return (
    <PdfDropArea>
      <div className={styles.page}>
        {userPending ? (
          <div aria-busy="true">
            <Skeleton width={GREETING_SKELETON_WIDTH} height={GREETING_SKELETON_HEIGHT} radius="var(--radius-sm)" />
          </div>
        ) : (
          <PageHeader
            title={title}
            description={DASHBOARD_COPY.description}
            actions={
              <div className={styles.headerActions}>
                <Select
                  className={styles.periodSelect}
                  label={DASHBOARD_COPY.period}
                  hideLabel
                  options={PERIOD_OPTIONS}
                  value={period}
                  onValueChange={choosePeriod}
                />
                <NewTranslationLink />
              </div>
            }
          />
        )}
        <div className={styles.layout}>
          <div className={styles.main}>
            <QuickActions />
            <DashboardLibrary
              files={files}
              isPending={pages.isPending}
              error={pages.error}
              onRetry={() => pages.refetch()}
            />
          </div>
          <div className={styles.aside}>
            <ActivityFeed period={period} />
            {files && files.length > 0 ? <StorageOverview /> : null}
          </div>
        </div>
      </div>
    </PdfDropArea>
  )
}

export default DashboardPage
