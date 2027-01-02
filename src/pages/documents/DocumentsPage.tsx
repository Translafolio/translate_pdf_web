import { useFileSelection } from '../../shared/hooks/useFileSelection'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { DocumentsSearch } from '../../app/searchParams'
import PdfDropArea from '../../shared/components/documents/PdfDropArea'
import FileSelectionActions from '../../shared/components/documents/FileSelectionActions'
import PageHeader from '../../shared/components/layout/PageHeader'
import NewTranslationLink from '../../shared/components/translate/NewTranslationLink'
import { useFolders } from '../../shared/hooks/useFolders'
import { useTranslatePdf } from '../../shared/hooks/useTranslatePdf'
import { UNSORTED_FOLDER } from '../../shared/models/folders'
import DocumentsContent from './components/DocumentsContent'
import type { EmptyReason } from './components/DocumentsEmpty'
import DocumentsToolbar from './components/DocumentsToolbar'
import { DOCUMENTS_COPY } from './constants/documentsCopy'
import styles from './DocumentsPage.styles'
import { useDocumentsSource } from './hooks/useDocumentsSource'
import { folderHeading, isMissingFolder } from './utils/folderHeading'

const emptyReason = ({ q, status, folder }: DocumentsSearch): EmptyReason => {
  if (q || status) return 'filters'
  if (!folder) return 'library'
  return folder === UNSORTED_FOLDER ? 'unsorted' : 'folder'
}

/** Every uploaded PDF, page by page, or filtered by `?q`, `?status` and `?folder` (PLAN.md §4.1). */
const DocumentsPage = () => {
  const search = useSearch({ from: '/app/documents' })
  const navigate = useNavigate({ from: '/documents' })
  const translatePdf = useTranslatePdf()
  const folders = useFolders()
  const missingFolder = isMissingFolder(search.folder, folders)
  const source = useDocumentsSource(search, !missingFolder)
  const heading = folderHeading(search.folder, folders)
  const pageKey = JSON.stringify([search.q, search.status, search.folder])
  const setSearch = (next: DocumentsSearch) => navigate({ search: next, replace: true })

  return (
    <PdfDropArea>
      <PageHeader
        title={heading?.title ?? DOCUMENTS_COPY.title}
        description={heading ? heading.description : DOCUMENTS_COPY.description}
        actions={<NewTranslationLink />}
      />
      <DocumentsToolbar
        search={search}
        countLabel={
          !missingFolder && source.files.length > 0 ? DOCUMENTS_COPY.count(source.files.length, source.hasMore) : null
        }
        onChange={setSearch}
      />
      <div className={styles.content}>
        <DocumentsLibrary
          key={pageKey}
          source={source}
          pageKey={pageKey}
          view={search.view}
          reason={missingFolder ? 'missing-folder' : emptyReason(search)}
          onShowAll={() => setSearch({})}
          onClearFilters={() => setSearch(search.folder ? { folder: search.folder } : {})}
          onFile={(files) => translatePdf(files)}
        />
      </div>
    </PdfDropArea>
  )
}

type DocumentsLibraryProps = {
  source: ReturnType<typeof useDocumentsSource>
  pageKey: string
  view?: DocumentsSearch['view']
  reason: EmptyReason
  onShowAll: () => void
  onClearFilters: () => void
  onFile: (files: File[]) => void
}

const DocumentsLibrary = ({ source, pageKey, view, ...empty }: DocumentsLibraryProps) => {
  const { selectedFiles, selectedIds, toggleSelected, clear } = useFileSelection(source.files)

  return (
    <>
      <FileSelectionActions files={selectedFiles} onClear={clear} />
      <DocumentsContent
        source={source}
        pageKey={pageKey}
        view={view}
        selectedFiles={selectedFiles}
        selectedIds={selectedIds}
        onToggleSelected={toggleSelected}
        {...empty}
      />
    </>
  )
}

export default DocumentsPage
