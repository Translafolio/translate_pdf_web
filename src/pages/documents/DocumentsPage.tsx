import { useNavigate, useSearch } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'
import type { DocumentsSearch } from '../../app/searchParams'
import PdfDropArea from '../../shared/components/documents/PdfDropArea'
import PageHeader from '../../shared/components/layout/PageHeader'
import Button from '../../shared/components/ui/Button'
import { useFolders } from '../../shared/hooks/useFolders'
import { useTranslateDialog } from '../../shared/stores/useTranslateDialog'
import DocumentsContent from './components/DocumentsContent'
import DocumentsToolbar from './components/DocumentsToolbar'
import { DOCUMENTS_COPY } from './constants/documentsCopy'
import styles from './DocumentsPage.module.css'
import { useDocumentsSource } from './hooks/useDocumentsSource'
import { folderHeading } from './utils/folderHeading'

/** Every uploaded PDF, page by page, or filtered by `?q` and `?status` (PLAN.md §4.1). */
const DocumentsPage = () => {
  const search = useSearch({ from: '/app/documents' })
  const navigate = useNavigate({ from: '/documents' })
  const showTranslate = useTranslateDialog((state) => state.show)
  const source = useDocumentsSource(search)
  const folders = useFolders()
  const filtered = Boolean(search.q || search.status || search.folder)
  const heading = folderHeading(search.folder, folders.folders)
  const setSearch = (next: DocumentsSearch) => navigate({ search: next, replace: true })

  return (
    <PdfDropArea>
      <PageHeader
        title={heading?.title ?? DOCUMENTS_COPY.title}
        description={heading?.description ?? DOCUMENTS_COPY.description}
        actions={
          <Button variant="primary" leadingIcon={<Sparkles />} onClick={() => showTranslate()}>
            {DOCUMENTS_COPY.newTranslation}
          </Button>
        }
      />
      <DocumentsToolbar
        search={search}
        countLabel={source.files.length > 0 ? DOCUMENTS_COPY.count(source.files.length, source.hasMore) : null}
        onChange={setSearch}
      />
      <div className={styles.content}>
        <DocumentsContent
          isPending={source.isPending}
          error={source.error}
          files={source.files}
          filtered={filtered}
          emptyFolder={Boolean(search.folder && !search.q && !search.status)}
          onShowAll={() => setSearch({})}
          onRetry={source.refetch}
          onClearFilters={() => setSearch(search.folder ? { folder: search.folder } : {})}
          onFile={(file) => showTranslate({ kind: 'upload', file })}
        />
        {source.hasMore ? (
          <div className={styles.footer}>
            <Button loading={source.isFetchingMore} onClick={source.loadMore}>
              {DOCUMENTS_COPY.loadMore}
            </Button>
          </div>
        ) : null}
      </div>
    </PdfDropArea>
  )
}

export default DocumentsPage
