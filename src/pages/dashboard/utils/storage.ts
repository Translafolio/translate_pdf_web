import type { StorageUsage } from '../../../shared/models/api'

export type StorageGroup = 'translated' | 'inProgress' | 'original' | 'extracted'

/** Share of the quota at which the gauge warns. */
const WARN_SHARE = 0.9

/**
 * Splits the used space for the gauge. Edited PDFs count with the translated
 * files, and extracted text on its own; everything else that isn't translated or
 * translating is an original.
 */
export const storageGroups = (usage: StorageUsage): { id: StorageGroup; bytes: number }[] => {
  const translated = usage.translated_bytes + usage.edited_bytes
  const extracted = usage.extracted_bytes
  const original = Math.max(usage.used_bytes - translated - usage.in_progress_bytes - extracted, 0)
  return [
    { id: 'translated', bytes: translated },
    { id: 'inProgress', bytes: usage.in_progress_bytes },
    { id: 'original', bytes: original },
    { id: 'extracted', bytes: extracted },
  ]
}

/** Which limits of the quota are close. */
export const storageWarnings = (usage: StorageUsage) => ({
  bytes: usage.used_bytes >= usage.max_bytes * WARN_SHARE,
  files: usage.file_count >= usage.max_files * WARN_SHARE,
})
