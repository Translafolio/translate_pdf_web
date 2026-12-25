/** [1, 2, 3, 7, 9, 10] → "1–3, 7, 9–10". */
export const formatPageList = (pages: readonly number[]): string => {
  const sorted = [...new Set(pages)].toSorted((a, b) => a - b)
  if (sorted.length === 0) return ''
  const ranges: string[] = []
  let start = sorted[0]
  let end = start
  for (const page of sorted.slice(1)) {
    if (page === end + 1) {
      end = page
      continue
    }
    ranges.push(start === end ? `${start}` : `${start}–${end}`)
    start = page
    end = page
  }
  ranges.push(start === end ? `${start}` : `${start}–${end}`)
  return ranges.join(', ')
}
