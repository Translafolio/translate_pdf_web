import PagedList from '../../../../shared/components/ui/PagedList'
import { X } from 'lucide-react'
import ExistingFileField from '../../../../shared/components/translate/ExistingFileField'
import FileField from '../../../../shared/components/translate/FileField'
import Dropzone from '../../../../shared/components/ui/Dropzone'
import IconButton from '../../../../shared/components/ui/IconButton'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import SegmentedControl from '../../../../shared/components/ui/SegmentedControl'
import { TRANSLATE_LABELS } from '../../../../shared/constants/translateLabels'
import { formatBytes } from '../../../../shared/utils/format'
import FileRow from '../../components/FileRow'
import MoveButtons from '../../components/MoveButtons'
import { TOOL_RUN_COPY } from '../../constants/toolRunCopy'
import { PDF_TOOLS_COPY } from '../constants/pdfToolsCopy'
import type { PdfSources } from '../hooks/usePdfSources'
import type { PdfSource, SourceKind } from '../models/pdfTool'
import styles from '../PdfToolsPage.styles'

const ACCEPT = 'application/pdf,.pdf'

const KIND_OPTIONS: { value: SourceKind; label: string }[] = [
  { value: 'upload', label: TRANSLATE_LABELS.sourceUpload },
  { value: 'stored', label: TRANSLATE_LABELS.sourceExisting },
]

const describe = (source: PdfSource) =>
  source.kind === 'stored'
    ? `${TRANSLATE_LABELS.pageSummary(source.file.page_count)} · ${formatBytes(source.file.size_bytes)}`
    : formatBytes(source.file.size)

/** One PDF, dropped or picked from the documents. */
const SingleSource = ({ pdfs }: { pdfs: PdfSources }) => {
  const [source] = pdfs.sources

  if (pdfs.kind === 'stored') {
    return <ExistingFileField selected={source?.kind === 'stored' ? source.file : null} onFileChange={pdfs.addStored} />
  }
  return (
    <FileField
      stored={null}
      upload={source?.kind === 'upload' ? source.file : null}
      onUploadChange={(file) => {
        if (file) pdfs.addUploads([file])
        else pdfs.remove((source as PdfSource).id)
      }}
      error={pdfs.problem ?? undefined}
    />
  )
}

/** Several PDFs from both places, in the order they are joined. */
const SourceList = ({ pdfs }: { pdfs: PdfSources }) => {
  const { sources } = pdfs

  return (
    <>
      {pdfs.kind === 'stored' ? (
        <ExistingFileField selected={null} onFileChange={pdfs.addStored} />
      ) : (
        <Dropzone
          title={PDF_TOOLS_COPY.dropTitleMany}
          description="Add up to 20 PDFs, then arrange them in merge order."
          accept={ACCEPT}
          multiple
          onFiles={pdfs.addUploads}
        />
      )}
      {pdfs.problem ? <InlineAlert tone="warning" title={pdfs.problem} /> : null}
      {sources.length === 0 ? null : (
        <PagedList items={sources} label="Merge files">
          {(visible) => (
            <ol className={styles.files} aria-label={PDF_TOOLS_COPY.files}>
              {visible.map((source) => (
                <li key={source.id}>
                  <FileRow name={source.file.name} meta={describe(source)}>
                    <span className={styles.fileActions}>
                      <MoveButtons
                        name={source.file.name}
                        index={sources.indexOf(source)}
                        count={sources.length}
                        onMove={(step) => pdfs.move(source.id, step)}
                      />
                      <IconButton
                        size="sm"
                        variant="ghost"
                        label={TOOL_RUN_COPY.remove(source.file.name)}
                        icon={<X />}
                        onClick={() => pdfs.remove(source.id)}
                      />
                    </span>
                  </FileRow>
                </li>
              ))}
            </ol>
          )}
        </PagedList>
      )}
    </>
  )
}

/** Where the PDFs come from: this device or the documents of the account. */
const SourceField = ({ pdfs, multiple }: { pdfs: PdfSources; multiple: boolean }) => (
  <>
    <SegmentedControl
      label={TRANSLATE_LABELS.sourceKind}
      options={KIND_OPTIONS}
      value={pdfs.kind}
      onValueChange={pdfs.chooseKind}
      className={styles.segments}
    />
    {multiple ? <SourceList pdfs={pdfs} /> : <SingleSource pdfs={pdfs} />}
  </>
)

export default SourceField
