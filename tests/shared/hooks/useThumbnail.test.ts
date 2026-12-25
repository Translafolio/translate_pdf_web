import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper } from '@support/queryWrapper'
import { makeFile } from '@support/factories'
import * as thumbnails from '@/shared/utils/api/fileThumbnail'
import { useThumbnail } from '@/shared/hooks/useThumbnail'

afterEach(() => vi.restoreAllMocks())

describe('useThumbnail', () => {
  it('loads the picture when enabled, and not otherwise', async () => {
    const load = vi.spyOn(thumbnails, 'loadThumbnail').mockResolvedValue('data:image/png;base64,x')
    const { wrapper } = createQueryWrapper()
    const idle = renderHook(() => useThumbnail(makeFile(), false), { wrapper })
    expect(idle.result.current.fetchStatus).toBe('idle')
    expect(load).not.toHaveBeenCalled()

    const active = renderHook(() => useThumbnail(makeFile(), true), { wrapper })
    await waitFor(() => expect(active.result.current.data).toBe('data:image/png;base64,x'))
    expect(load.mock.calls[0][0]).toBe('file-1')
  })
})
