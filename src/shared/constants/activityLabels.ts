import type { RunError, RunErrorCause } from '../models/api'

/** Copy for run activity: the dashboard feed and the notifications bell. */
export const ACTIVITY_LABELS = {
  completed: 'Translated',
  updated: 'PDF updated with your edits',
  failed: 'Failed',
  canceled: 'Canceled',
  running: 'Translating',
  queued: 'Waiting to start',
  updating: 'Updating the PDF',
  unknownFile: 'A deleted document',
  emptyTitle: 'Nothing yet',
  emptyText: 'Translations you start show up here.',
  notificationsTitle: 'Notifications',
  notificationsNew: 'New finished translations',
  notificationsEmptyTitle: "You're all caught up",
  notificationsEmptyText: 'Finished and failed translations will show up here.',
} as const

/** Short failure reasons, for one-line activity items. */
export const RUN_ERROR_CAUSE_SHORT: Record<RunErrorCause, string> = {
  provider_auth_failed: 'API key refused',
  model_not_found: 'model not found',
  rate_limited: 'rate limited or out of credit',
  provider_unavailable: 'provider unavailable',
  context_too_long: 'too long for the model',
  content_refused: 'refused by content policy',
  request_rejected: 'request rejected by the provider',
  provider_error: 'provider error',
}

export const RUN_ERROR_SHORT: Record<RunError, string> = {
  credential_unavailable: 'model credential deleted',
  endpoint_not_allowed: 'model endpoint not allowed',
  ocr_engine_unavailable: 'OCR engine unavailable',
  ocr_failed: 'reading the pages failed',
  translation_failed: 'translating failed',
  rendering_failed: 'building the PDF failed',
  timed_out: 'took too long',
  worker_lost: 'the server stopped',
  internal_error: 'server error',
}
