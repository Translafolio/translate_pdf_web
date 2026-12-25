import { useState } from 'react'
import { moveItem } from '../../utils/moveItem'
import { IMAGES_COPY } from '../constants/imagesCopy'
import type { ImageItem } from '../models/imageItem'

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
/** One PDF takes at most this many pictures. */
const MAX_IMAGES = 100

/** The chosen images, in page order, with reorder, rotate and remove. */
export const useImageList = () => {
  const [items, setItems] = useState<ImageItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  const add = (files: File[]) => {
    const images = files.filter((file) => IMAGE_TYPES.has(file.type))
    const added = images
      .slice(0, Math.max(MAX_IMAGES - items.length, 0))
      .map((file) => ({ id: crypto.randomUUID(), file, quarterTurns: 0 }))
    if (added.length < images.length) setProblem(IMAGES_COPY.tooMany(MAX_IMAGES))
    else setProblem(images.length < files.length ? IMAGES_COPY.notImage : null)
    if (added.length === 0) return
    setItems((current) => [...current, ...added])
    setSelectedId((current) => current ?? (added[0] as ImageItem).id)
  }

  const remove = (id: string) => {
    const rest = items.filter((item) => item.id !== id)
    setItems(rest)
    setProblem(null)
    if (selectedId === id) setSelectedId(rest[0]?.id ?? null)
  }

  const move = (id: string, step: -1 | 1) => setItems((current) => moveItem(current, id, step))

  const rotate = (id: string) =>
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, quarterTurns: item.quarterTurns + 1 } : item)),
    )

  const selected = items.find((item) => item.id === selectedId) ?? null
  return { items, selected, problem, select: setSelectedId, add, remove, move, rotate }
}

export type ImageList = ReturnType<typeof useImageList>
