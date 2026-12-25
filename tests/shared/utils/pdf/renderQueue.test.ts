import { describe, expect, it } from 'vitest'
import { queueRender, RENDER_PRIORITY } from '@/shared/utils/pdf/renderQueue'

/** A job that finishes when the test says so. */
const job = (log: string[], name: string) => {
  let finish!: () => void
  const done = new Promise<void>((resolve) => {
    finish = resolve
  })
  const work = () => {
    log.push(name)
    return done
  }
  return { work, finish }
}

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

describe('queueRender', () => {
  it('runs the page first, then thumbnails in the order asked, at most three at a time', async () => {
    const log: string[] = []
    const jobs = ['t1', 't2', 'p1', 't3', 't4'].map((name) => ({ name, ...job(log, name) }))
    for (const { name, work } of jobs) {
      queueRender(name.startsWith('p') ? RENDER_PRIORITY.page : RENDER_PRIORITY.thumbnail, work)
    }

    await flush()
    expect(log).toEqual(['p1', 't1', 't2'])

    jobs[0].finish()
    await flush()
    expect(log).toEqual(['p1', 't1', 't2', 't3'])

    for (const { finish } of jobs) finish()
    await flush()
    expect(log).toEqual(['p1', 't1', 't2', 't3', 't4'])
  })

  it('drops a job that has not started, and ignores a second drop', async () => {
    const log: string[] = []
    const running = ['a', 'b', 'c'].map((name) => job(log, name))
    for (const item of running) queueRender(RENDER_PRIORITY.thumbnail, item.work)
    const dropped = job(log, 'dropped')
    const drop = queueRender(RENDER_PRIORITY.thumbnail, dropped.work)

    drop()
    drop()
    for (const item of running) item.finish()
    await flush()

    expect(log).toEqual(['a', 'b', 'c'])
  })

  it('does nothing when dropped after it started', async () => {
    const log: string[] = []
    const first = job(log, 'first')
    const drop = queueRender(RENDER_PRIORITY.page, first.work)
    await flush()
    drop()
    first.finish()
    await flush()
    expect(log).toEqual(['first'])
  })
})
