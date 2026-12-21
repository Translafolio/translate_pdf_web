import { useNavigate, useSearch } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { StorageSearch, StorageSort } from '../../app/searchParams'
import PageHeader from '../../shared/components/layout/PageHeader'
import Button from '../../shared/components/ui/Button'
import SearchField from '../../shared/components/ui/SearchField'
import Select from '../../shared/components/ui/Select'
import { useAllFiles } from '../../shared/hooks/useFiles'
import type { PdfFile } from '../../shared/models/api'
import { useTranslateDialog } from '../../shared/stores/useTranslateDialog'
import StorageContent from './components/StorageContent'
import StorageSummary from './components/StorageSummary'
import { DEFAULT_SORT, SORT_OPTIONS, STORAGE_COPY } from './constants/storageCopy'
import styles from './StoragePage.module.css'
import { storageRows, totalBytes } from './utils/storageFiles'

/** Every document with its size, sorted and filtered by `?sort` and `?q`. */
const StoragePage = () => {
  const search = useSearch({ from: '/app/storage' })
  const navigate = useNavigate({ from: '/storage' })
  const showTranslate = useTranslateDialog((state) => state.show)
  const files = useAllFiles()
  const [toDelete, setToDelete] = useState<PdfFile | null>(null)
  const all = files.data ?? []
  const sort = search.sort ?? DEFAULT_SORT
  const rows = storageRows(all, sort, search.q)

  const setSearch = (next: StorageSearch) => void navigate({ search: next, replace: true })

  return (
    <div className={styles.page}>
      <PageHeader
        title={STORAGE_COPY.title}
        description={STORAGE_COPY.description}
        actions={
          <Button variant="primary" leadingIcon={<Sparkles />} onClick={() => showTranslate()}>
            {STORAGE_COPY.newTranslation}
          </Button>
        }
      />
      <StorageSummary />
      <div className={styles.toolbar}>
        <SearchField
          className={styles.search}
          label={STORAGE_COPY.search}
          placeholder={STORAGE_COPY.search}
          value={search.q ?? ''}
          onChange={(event) => setSearch({ ...search, q: event.target.value || undefined })}
        />
        <Select
          className={styles.sort}
          label={STORAGE_COPY.sort}
          hideLabel
          options={SORT_OPTIONS}
          value={sort}
          onValueChange={(value) => setSearch({ ...search, sort: value as StorageSort })}
        />
        {files.isSuccess && all.length > 0 ? (
          <span className={styles.count}>{STORAGE_COPY.count(rows.length, all.length)}</span>
        ) : null}
      </div>
      <StorageContent
        isPending={files.isPending}
        error={files.error}
        rows={rows}
        totalCount={all.length}
        totalBytes={totalBytes(all)}
        toDelete={toDelete}
        onDelete={setToDelete}
        onRetry={() => void files.refetch()}
        onClearSearch={() => setSearch({ ...search, q: undefined })}
      />
    </div>
  )
}

export default StoragePage
