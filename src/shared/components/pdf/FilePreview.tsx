import { isPdf } from '../../utils/pdf/isPdf'
import { FileText } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { css } from '../../../styles/css'
import { usePdfDocument } from '../../hooks/usePdfDocument'
import PdfPage from './PdfPage'

const frame = css({
  flexShrink: 0,
  width: '52px',
  height: '68px',
  overflow: 'hidden',
  borderRadius: 'sm',
  display: 'grid',
  placeItems: 'center',
  bg: 'bg.muted',
})

const ImagePreview = ({ file }: { file: File }) => {
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const reader = new FileReader()
    const target = image.current!
    reader.onload = () => {
      target.src = String(reader.result)
    }
    reader.readAsDataURL(file)
    return () => reader.abort()
  }, [file])
  return <img ref={image} alt="" className={css({ width: 'full', height: 'full', objectFit: 'contain' })} />
}

const FilePreview = ({ file, onPageCount }: { file: File; onPageCount?: (count: number) => void }) => {
  const { document } = usePdfDocument(isPdf(file) ? file : null, '', onPageCount)
  return (
    <div className={frame} aria-hidden="true">
      {document ? (
        <PdfPage document={document} pageNumber={1} width={52} />
      ) : file.type.startsWith('image/') ? (
        <ImagePreview file={file} />
      ) : (
        <FileText />
      )}
    </div>
  )
}
export default FilePreview
