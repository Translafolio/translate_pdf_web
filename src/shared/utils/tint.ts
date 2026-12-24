export const TINTS = ['sage', 'mint', 'sand', 'lavender', 'blush'] as const
export type Tint = (typeof TINTS)[number]

/** The same name always gets the same pastel tint (PLAN.md §3.1). */
export const tintForName = (name: string): Tint => {
  let hash = 0
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) as number)) >>> 0
  return TINTS[hash % TINTS.length]
}
