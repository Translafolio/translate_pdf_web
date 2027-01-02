import { useFileSelection } from '../../shared/hooks/useFileSelection'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import type { StorageSearch, StorageSort } from '../../app/searchParams'
import DocumentViewToggle from '../../shared/components/documents/DocumentViewToggle'
import FileSelectionActions from '../../shared/components/documents/FileSelectionActions'
import PageHeader from '../../shared/components/layout/PageHeader'
import NewTranslationLink from '../../shared/components/translate/NewTranslationLink'
import SearchField from '../../shared/components/ui/SearchField'
import Select from '../../shared/components/ui/Select'
import { useAllFiles } from '../../shared/hooks/useFiles'
import type { PdfFile } from '../../shared/models/api'
import StorageContent, { type StorageContentProps } from './components/StorageContent'
import StorageSummary from './components/StorageSummary'
import { DEFAULT_SORT, SORT_OPTIONS, STORAGE_COPY } from './constants/storageCopy'
import styles from './StoragePage.styles'
import { storageRows, totalBytes } from './utils/storageFiles'

/** Every document with its size, sorted and filtered by `?sort` and `?q`. */
const StoragePage = () => {
  const search = useSearch({ from: '/app/storage' })
  const navigate = useNavigate({ from: '/storage' })
  const allFiles = useAllFiles()
  const matchingFiles = useAllFiles({ q: search.q })
  const [toDelete, setToDelete] = useState<PdfFile | null>(null)
  const files = search.q ? matchingFiles : allFiles
  const all = allFiles.data ?? []
  const matching = search.q ? (matchingFiles.data ?? []) : all
  const sort = search.sort ?? DEFAULT_SORT
  const rows = storageRows(matching, sort)

  const setSearch = (next: StorageSearch) => void navigate({ search: next, replace: true })

  return (
    <div className={styles.page}>
      <PageHeader title={STORAGE_COPY.title} description={STORAGE_COPY.description} actions={<NewTranslationLink />} />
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
        <DocumentViewToggle
          value={search.view ?? 'list'}
          onChange={(view) => setSearch({ ...search, view: view === 'list' ? undefined : view })}
        />
        {files.isSuccess && all.length > 0 ? (
          <span className={styles.count}>{STORAGE_COPY.count(rows.length, all.length)}</span>
        ) : null}
      </div>
      <StorageLibrary
        key={search.q ?? 'all'}
        isPending={files.isPending || allFiles.isPending}
        error={files.error ?? allFiles.error}
        rows={rows}
        totalCount={all.length}
        matchingCount={rows.length}
        totalBytes={totalBytes(all)}
        view={search.view}
        pageKey={JSON.stringify([search.q, sort])}
        toDelete={toDelete}
        onDelete={setToDelete}
        onRetry={() => {
          void files.refetch()
          if (files !== allFiles) void allFiles.refetch()
        }}
        onClearSearch={() => setSearch({ ...search, q: undefined })}
      />
    </div>
  )
}

type StorageLibraryProps = Omit<StorageContentProps, 'selectedIds' | 'onToggleSelected'>

const StorageLibrary = ({ onDelete, ...props }: StorageLibraryProps) => {
  const { selectedFiles, selectedIds, toggleSelected, clear } = useFileSelection(props.rows)

  return (
    <>
      <FileSelectionActions files={selectedFiles} onClear={clear} />
      <StorageContent
        {...props}
        selectedFiles={selectedFiles}
        selectedIds={selectedIds}
        onToggleSelected={toggleSelected}
        onDelete={onDelete}
      />
    </>
  )
}

export default StoragePage
