import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useToolRun } from '@/pages/tools/hooks/useToolRun'
import type { UploadOptions } from '@/shared/utils/api/sendWithProgress'

const result = new File(['x'], 'a.pdf', { type: 'application/pdf' })

describe('useToolRun', () => {
  it('starts idle', () => {
    expect(renderHook(() => useToolRun()).result.current.state).toEqual({ status: 'idle' })
  })

  it('gives the new file, and keeps it', async () => {
    const { result: hook } = renderHook(() => useToolRun())
    let file: File | null = null
    await act(async () => {
      file = await hook.current.run(async () => result)
    })
    expect(file).toBe(result)
    expect(hook.current.state).toEqual({ status: 'done', file: result })
  })

  it('shows the progress of the upload while it runs', async () => {
    let upload!: UploadOptions
    let finish = () => {}
    const { result: hook } = renderHook(() => useToolRun())
    act(() => {
      void hook.current.run((options) => {
        upload = options
        return new Promise((resolve) => (finish = () => resolve(result)))
      })
    })
    expect(hook.current.state).toEqual({ status: 'running', upload: null })
    act(() => upload.onProgress?.({ loaded: 1, total: 4 }))
    expect(hook.current.state).toEqual({ status: 'running', upload: { loaded: 1, total: 4 } })
    await act(async () => finish())
    expect(hook.current.state.status).toBe('done')
  })

  it('keeps why it failed, and gives no file', async () => {
    const error = new Error('offline')
    const { result: hook } = renderHook(() => useToolRun())
    let file: File | null = result
    await act(async () => {
      file = await hook.current.run(() => Promise.reject(error))
    })
    expect(file).toBeNull()
    expect(hook.current.state).toEqual({ status: 'failed', error })
  })

  it('stops a request that a newer one replaced, ignoring its answer', async () => {
    const signals: AbortSignal[] = []
    const finishers: Array<() => void> = []
    const { result: hook } = renderHook(() => useToolRun())
    const start = (name: string) =>
      hook.current.run(({ signal }) => {
        signals.push(signal as AbortSignal)
        return new Promise((resolve) => finishers.push(() => resolve(new File(['x'], name))))
      })
    let first: File | null | undefined
    let second: File | null | undefined
    act(() => {
      void start('first.pdf').then((file) => (first = file))
    })
    act(() => {
      void start('second.pdf').then((file) => (second = file))
    })
    expect(signals[0].aborted).toBe(true)
    expect(signals[1].aborted).toBe(false)
    await act(async () => finishers[0]())
    expect(hook.current.state.status).toBe('running')
    await act(async () => finishers[1]())
    expect(first).toBeNull()
    expect(second?.name).toBe('second.pdf')
    expect(hook.current.state).toMatchObject({ status: 'done', file: { name: 'second.pdf' } })
  })

  it('ignores the failure of a request that was replaced', async () => {
    const rejecters: Array<(error: Error) => void> = []
    const { result: hook } = renderHook(() => useToolRun())
    act(() => {
      void hook.current.run(() => new Promise((_resolve, reject) => rejecters.push(reject)))
    })
    act(() => hook.current.reset())
    await act(async () => rejecters[0](new Error('aborted')))
    expect(hook.current.state).toEqual({ status: 'idle' })
  })

  it('stops a running request, or puts its result away, on reset', async () => {
    const { result: hook } = renderHook(() => useToolRun())
    await act(async () => {
      await hook.current.run(async () => result)
    })
    act(() => hook.current.reset())
    expect(hook.current.state).toEqual({ status: 'idle' })
  })

  it('stops the request when the page is left', () => {
    let signal!: AbortSignal
    const { result: hook, unmount } = renderHook(() => useToolRun())
    act(() => {
      void hook.current.run((options) => {
        signal = options.signal as AbortSignal
        return new Promise(() => undefined)
      })
    })
    unmount()
    expect(signal.aborted).toBe(true)
  })
})
