import { FileArchive, FileText } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './ToolRun.module.css'

export type FileRowProps = {
  name: string
  meta: string
  archive?: boolean
  /** Buttons at the end of the row. */
  children?: ReactNode
}

/** A file with its size, and what can be done with it. */
const FileRow = ({ name, meta, archive = false, children }: FileRowProps) => (
  <div className={styles.file}>
    <span className={styles.fileIcon} aria-hidden="true">
      {archive ? <FileArchive /> : <FileText />}
    </span>
    <span className={styles.fileText}>
      <span className={styles.fileName} title={name}>
        {name}
      </span>
      <span className={styles.fileMeta}>{meta}</span>
    </span>
    {children}
  </div>
)

export default FileRow
