/** [1, 2, 3, 7, 9, 10] → "1–3, 7, 9–10". */
export const formatPageList = (pages: readonly number[]): string => {
  const sorted = [...new Set(pages)].toSorted((a, b) => a - b)
  const ranges: string[] = []
  let start = sorted[0]
  let end = start
  for (const page of sorted.slice(1)) {
    if (end !== undefined && page === end + 1) {
      end = page
      continue
    }
    if (start !== undefined && end !== undefined) ranges.push(start === end ? `${start}` : `${start}–${end}`)
    start = page
    end = page
  }
  if (start !== undefined && end !== undefined) ranges.push(start === end ? `${start}` : `${start}–${end}`)
  return ranges.join(', ')
}
