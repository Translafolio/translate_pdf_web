/** The list with one item a place earlier or later, or as it was at the ends. */
export const moveItem = <Item extends { id: string }>(items: Item[], id: string, step: -1 | 1): Item[] => {
  const index = items.findIndex((item) => item.id === id)
  const target = index + step
  const item = items[index]
  if (!item || target < 0 || target >= items.length) return items
  const next = items.toSpliced(index, 1)
  next.splice(target, 0, item)
  return next
}
