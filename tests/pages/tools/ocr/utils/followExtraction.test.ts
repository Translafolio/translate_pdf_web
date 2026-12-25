import { afterEach, describe, expect, it, vi } from 'vitest'
import * as following from '@/shared/utils/runs/followEvents'
import { followExtraction } from '@/pages/tools/ocr/utils/followExtraction'
import { blankExtraction } from '@/pages/tools/ocr/utils/extractionEvents'
import { makeEvent, makeExtraction } from '@support/factories'
import { mockGet } from '@support/mockApi'

afterEach(() => vi.restoreAllMocks())

const start = () => {
  const stop = vi.fn()
  const follow = vi.spyOn(following, 'followEvents').mockReturnValue(stop)
  const onExtraction = vi.fn()
  const onGone = vi.fn()
  const initial = makeExtraction({ id: 'a/b', status: 'running' })
  const stopFollowing = followExtraction({ initial, onExtraction, onGone })
  const options = follow.mock.calls[0]?.[0] as Parameters<typeof following.followEvents<typeof initial>>[0]
  return { stop, stopFollowing, onExtraction, onGone, initial, options }
}

describe('followExtraction', () => {
  it('gives back the way to stop following', () => {
    const { stop, stopFollowing } = start()
    expect(stopFollowing).toBe(stop)
  })

  it('follows the stream of the extraction, with its id encoded', () => {
    expect(start().options.streamPath).toBe('/text-extractions/a%2Fb/events/stream')
  })

  it('replays the stream onto the blank extraction', () => {
    const { options, initial } = start()
    expect(options.initial).toEqual(blankExtraction(initial))
  })

  it('applies the events of an extraction', () => {
    const { options, initial } = start()
    expect(options.applyEvent(initial, makeEvent({ type: 'run_canceled' })).status).toBe('canceled')
  })

  it('knows when an extraction is settled, and when it is only passing', () => {
    const { options, initial } = start()
    expect(options.isSettled(initial)).toBe(false)
    expect(options.isSettled(makeExtraction({ status: 'completed' }))).toBe(true)
    expect(options.isPassing(makeExtraction({ status: 'failed' }))).toBe(true)
    expect(options.isPassing(initial)).toBe(false)
  })

  it('reads the extraction again to settle', async () => {
    mockGet({ '/text-extractions/{extraction_id}': makeExtraction({ status: 'completed' }) })
    const { options } = start()
    await expect(options.read(new AbortController().signal)).resolves.toMatchObject({ status: 'completed' })
  })

  it('hands the states and the loss of the extraction on', () => {
    const { options, onExtraction, onGone } = start()
    expect(options.onState).toBe(onExtraction)
    expect(options.onGone).toBe(onGone)
  })
})
