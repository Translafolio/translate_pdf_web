import { useRef, useState, type DragEvent } from 'react'

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')

/**
 * Drop a file anywhere on a page to translate it (PLAN.md §5.2). Spread
 * `handlers` on the page's container and show an overlay while `isDragging`.
 */
export const usePdfDrop = (onFile: (file: File | File[]) => void) => {
  const [isDragging, setIsDragging] = useState(false)
  // dragenter and dragleave fire for every child, so count them.
  const depth = useRef(0)

  const handlers = {
    onDragEnter: (event: DragEvent<HTMLElement>) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      depth.current += 1
      setIsDragging(true)
    },
    onDragOver: (event: DragEvent<HTMLElement>) => {
      if (hasFiles(event)) event.preventDefault()
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (!hasFiles(event)) return
      depth.current = Math.max(0, depth.current - 1)
      if (depth.current === 0) setIsDragging(false)
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      depth.current = 0
      setIsDragging(false)
      const file = event.dataTransfer.files[0]
      if (file) onFile(event.dataTransfer.files.length > 1 ? Array.from(event.dataTransfer.files) : file)
    },
  }

  return { isDragging, handlers }
}
