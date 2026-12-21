/** Joins class names, skipping falsy entries. */
export const cx = (...names: Array<string | false | null | undefined>) =>
  names.filter(Boolean).join(' ')
