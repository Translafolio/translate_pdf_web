import { useState } from 'react'
import type { ImageItem } from '../models/imageItem'

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])

/** The chosen images, in page order, with reorder, rotate and remove. */
export const useImageList = () => {
  const [items, setItems] = useState<ImageItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const add = (files: File[]) => {
    const added = files
      .filter((file) => IMAGE_TYPES.has(file.type))
      .map((file) => ({ id: crypto.randomUUID(), file, rotation: 0 }))
    if (added.length === 0) return
    setItems((current) => [...current, ...added])
    setSelectedId((current) => current ?? added[0]?.id ?? null)
  }

  const remove = (id: string) => {
    const rest = items.filter((item) => item.id !== id)
    setItems(rest)
    if (selectedId === id) setSelectedId(rest[0]?.id ?? null)
  }

  const move = (id: string, step: -1 | 1) =>
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id)
      const target = index + step
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      const [item] = next.splice(index, 1)
      if (item) next.splice(target, 0, item)
      return next
    })

  const rotate = (id: string) =>
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, rotation: (item.rotation + 90) % 360 } : item)),
    )

  const selected = items.find((item) => item.id === selectedId) ?? null
  return { items, selected, select: setSelectedId, add, remove, move, rotate }
}

export type ImageList = ReturnType<typeof useImageList>
