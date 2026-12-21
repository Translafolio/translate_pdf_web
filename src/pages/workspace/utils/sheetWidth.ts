/** The widest a sheet gets at 100%, so text stays readable on large screens. */
const MAX_FIT_WIDTH = 820
/** What a sheet falls back to before the canvas is measured. */
const UNMEASURED_WIDTH = 640
/** Matches the gap between split columns in the canvas's CSS. */
const COLUMN_GAP = 16
const MIN_WIDTH = 120

/**
 * The width of one sheet, from the canvas's content width (inside its
 * padding): at 100% the sheets fit the canvas (up to a readable
 * maximum), and zoom scales from there.
 */
export const sheetWidth = (canvasWidth: number, columns: number, zoom: number) => {
  const room = canvasWidth > 0 ? (canvasWidth - COLUMN_GAP * (columns - 1)) / columns : UNMEASURED_WIDTH
  const fit = Math.min(MAX_FIT_WIDTH, room)
  return Math.max(MIN_WIDTH, Math.round((fit * zoom) / 100))
}
