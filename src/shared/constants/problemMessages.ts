import type { ProblemCode } from '../models/api'

/** What to tell people for each API error code. Keep them short and actionable. */
export const PROBLEM_MESSAGES: Record<ProblemCode, string> = {
  unauthenticated: 'Your session ended. Sign in again.',
  invalid_login: "That username and password don't match.",
  too_many_attempts: 'Too many attempts. Wait a moment, then try again.',
  signup_disabled: 'Creating accounts is turned off on this server.',
  username_taken: 'That username is taken.',
  email_taken: 'An account already uses that email.',
  not_found: "We couldn't find that. It may have been deleted.",
  invalid_request: 'Some details are not valid. Check the highlighted fields.',
  credential_name_taken: 'You already have a credential with that name.',
  credential_in_use: 'Your model settings use this credential. Change them first.',
  api_key_required: 'This provider needs an API key.',
  endpoint_not_allowed: "The server doesn't allow that endpoint address.",
  unknown_credential: 'That credential no longer exists.',
  llm_settings_required: 'Choose your models in the model settings first.',
  file_too_large: 'That file is too large for this server.',
  request_too_large: 'That request is too large.',
  storage_full: 'Your storage is full. Delete some files first.',
  unsupported_media_type: 'Only PDF files can be uploaded.',
  invalid_pdf: "That PDF can't be used: it is damaged, password-protected or contains scripts.",
  invalid_image: "One of the pictures can't be used. Send PNG, JPEG or WebP pictures that aren't damaged.",
  folder_name_taken: 'You already have a folder with that name.',
  too_many_folders: 'You have 500 folders, the most an account can have. Delete one first.',
  unknown_language: "That language isn't supported.",
  page_out_of_range: "Some of those pages aren't in the document.",
  run_active: 'A translation or text extraction of this document is still running. Wait for it to finish, or cancel it first.',
  run_finished: 'That has already finished.',
  too_many_active_runs: 'You have too many translations and text extractions running. Wait for one to finish.',
  too_many_streams: 'Too many live updates are open. Close a tab and try again.',
  result_not_ready: "The result isn't ready yet.",
  result_unavailable: 'The translated PDF is gone. Translate the file again to recreate it.',
  unavailable: 'The server is busy or restarting. Try again in a moment.',
  internal_error: 'Something went wrong on the server. Try again.',
}

export const NETWORK_ERROR_MESSAGE = "Can't reach the server. Check your connection and try again."
export const UNKNOWN_ERROR_MESSAGE = 'Something went wrong. Try again.'

/** Only show known validation reasons. Never echo arbitrary server text. */
export const PDF_MESSAGES = new Map([
  ['PDFs with JavaScript are not accepted', 'This PDF contains JavaScript. Export a copy without scripts.'],
  ['Password-protected PDFs are not supported', 'Remove the password from this PDF before uploading it.'],
  ['Input file has an invalid PDF signature', 'The PDF header is invalid. Export the document as a PDF again.'],
  ['Input PDF has a missing or invalid end marker', 'The PDF may be incomplete. Download it again and retry.'],
  ['Input PDF has damaged document structure', 'The PDF structure is damaged. Export a new copy and try again.'],
  ['Input PDF has damaged page structure', 'The PDF has damaged pages. Export a new copy and try again.'],
  ['Input PDF exceeds the 1500 page limit', 'Split this PDF into files of 1,500 pages or fewer.'],
  ['The PDF takes too long to read', 'Checking this PDF took too long. Try splitting it into smaller files.'],
])
