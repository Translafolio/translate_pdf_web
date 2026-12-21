/** Radix links a dialog's description itself; without one, opt out explicitly. */
export const noDescriptionProps = (description?: string) =>
  description ? {} : { 'aria-describedby': undefined }
