import { useQuery } from '@tanstack/react-query'
import type { PdfFile } from '../models/api'
import { loadThumbnail } from '../utils/api/fileThumbnail'
import { queryKeys } from '../utils/api/queryKeys'

/** The first page of a file as an image, fetched once and kept for the session. */
export const useThumbnail = (file: PdfFile, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.thumbnail(file.id),
    queryFn: ({ signal }) => loadThumbnail(file.id, signal),
    enabled,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
  })
