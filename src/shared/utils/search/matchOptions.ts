/** Lowercase, without accents, so "espanol" finds "Español". */
export const normalizeSearch = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

/**
 * The items whose text contains every word of the query, those that start with
 * it first. Order is otherwise kept.
 */
export const matchOptions = <T>(items: readonly T[], query: string, textOf: (item: T) => string): T[] => {
  const wanted = normalizeSearch(query)
  if (wanted === '') return [...items]
  const words = wanted.split(/\s+/)
  const starts: T[] = []
  const contains: T[] = []
  for (const item of items) {
    const text = normalizeSearch(textOf(item))
    if (!words.every((word) => text.includes(word))) continue
    if (text.startsWith(wanted)) starts.push(item)
    else contains.push(item)
  }
  return [...starts, ...contains]
}
