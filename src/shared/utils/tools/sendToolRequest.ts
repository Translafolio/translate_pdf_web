import type {
  ArrangeOptions,
  CompressOptions,
  ImagesToPdfOptions,
  MergeOptions,
  RotateOptions,
  SplitOptions,
} from '../../models/api'
import { sendWithProgress, type UploadOptions } from '../api/sendWithProgress'

/** What each endpoint under `/tools` takes in its `options` part. */
type ToolRequests = {
  '/tools/merge': MergeOptions
  '/tools/split': SplitOptions
  '/tools/compress': CompressOptions
  '/tools/rotate': RotateOptions
  '/tools/arrange': ArrangeOptions
  '/tools/images-to-pdf': ImagesToPdfOptions
}

/**
 * Runs a tool on the server and gives its file. The request is multipart: the
 * options as JSON first, then one `files` part for each input that is sent.
 */
export const sendToolRequest = async <Path extends keyof ToolRequests>(
  path: Path,
  options: ToolRequests[Path],
  files: readonly File[],
  upload?: UploadOptions,
): Promise<Blob> => {
  const body = new FormData()
  body.append('options', new Blob([JSON.stringify(options)], { type: 'application/json' }))
  for (const file of files) body.append('files', file)
  const response = await sendWithProgress(path, { body }, upload)
  return response.blob()
}
