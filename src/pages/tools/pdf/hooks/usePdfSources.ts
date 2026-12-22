import { useState } from 'react'
import type { PdfFile } from '../../../../shared/models/api'
import { countPdfPages } from '../../../../shared/utils/pdf/countPdfPages'
import { isPdf } from '../../../../shared/utils/pdf/isPdf'
import { moveItem } from '../../utils/moveItem'
import { PDF_TOOLS_COPY } from '../constants/pdfToolsCopy'
import type { PdfSource, SourceKind } from '../models/pdfTool'

const MAX_INPUTS = 20

type PdfSourceOptions = {
  /** Several PDFs in order, from both places, instead of one. */
  multiple: boolean
  /** Whether to count the pages of dropped files, to check page numbers before sending. */
  countPages: boolean
}

/**
 * The PDFs a tool works on. A tool for one PDF remembers one of each kind, as
 * the translate form does, and uses the kind that is showing.
 */
export const usePdfSources = ({ multiple, countPages }: PdfSourceOptions) => {
  const [kind, setKind] = useState<SourceKind>('upload')
  const [all, setAll] = useState<PdfSource[]>([])
  const [problem, setProblem] = useState<string | null>(null)

  const add = (added: PdfSource[]) => {
    if (!multiple) {
      setAll((current) => [...current.filter((source) => source.kind !== added[0]?.kind), ...added.slice(0, 1)])
      return
    }
    const accepted = added.slice(0, Math.max(MAX_INPUTS - all.length, 0))
    if (accepted.length < added.length) setProblem(PDF_TOOLS_COPY.tooManyFiles(MAX_INPUTS))
    setAll((current) => [...current, ...accepted])
  }

  const count = async (id: string, file: File) => {
    const pageCount = await countPdfPages(file)
    setAll((current) =>
      current.map((source) => (source.id === id && source.kind === 'upload' ? { ...source, pageCount } : source)),
    )
  }

  const addUploads = (files: File[]) => {
    const pdfs = files.filter(isPdf)
    setProblem(pdfs.length < files.length ? PDF_TOOLS_COPY.notPdf : null)
    if (pdfs.length === 0) return
    const added = pdfs.map((file) => ({
      id: crypto.randomUUID(),
      kind: 'upload' as const,
      file,
      pageCount: countPages ? ('counting' as const) : null,
    }))
    add(added)
    if (countPages) for (const source of added) void count(source.id, source.file)
  }

  const addStored = (file: PdfFile) => {
    setProblem(null)
    add([{ id: crypto.randomUUID(), kind: 'stored', file, pageCount: file.page_count }])
  }

  const remove = (id: string) => {
    setProblem(null)
    setAll((current) => current.filter((source) => source.id !== id))
  }

  const move = (id: string, step: -1 | 1) => setAll((current) => moveItem(current, id, step))

  const chooseKind = (next: SourceKind) => {
    setProblem(null)
    setKind(next)
  }

  const sources = multiple ? all : all.filter((source) => source.kind === kind)
  return { kind, chooseKind, sources, problem, addUploads, addStored, remove, move }
}

export type PdfSources = ReturnType<typeof usePdfSources>
