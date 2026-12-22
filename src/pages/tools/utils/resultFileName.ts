/** The API takes names of up to 1024 characters once they are percent-encoded. */
const MAX_ENCODED_LENGTH = 900
const EXTENSION = /\.(pdf|png|jpe?g|webp)$/i
/** Slashes, control characters, and marks that change the direction of the text around them. */
const REFUSED_CHARACTERS = /[/\\\p{Cc}\p{Cs}\u202A-\u202E\u2066-\u2069]+/gu
const ONLY_DOTS = /^[.\s]*$/

/** Makes a name that the API and file systems accept, or '' when nothing is left of it. */
export const cleanFileName = (name: string): string => {
  const clean = name.replace(REFUSED_CHARACTERS, ' ').trim()
  if (ONLY_DOTS.test(clean)) return ''
  let length = 0
  const kept = Array.from(clean).filter((character) => {
    length += encodeURIComponent(character).length
    return length <= MAX_ENCODED_LENGTH
  })
  return kept.join('')
}

/** "report.pdf" → "report". */
export const baseName = (name: string): string => cleanFileName(name.replace(EXTENSION, ''))

/** "report.pdf" + "-pages.zip" → "report-pages.zip". */
export const resultFileName = (sourceName: string, ending: string): string =>
  `${baseName(sourceName) || 'document'}${ending}`
