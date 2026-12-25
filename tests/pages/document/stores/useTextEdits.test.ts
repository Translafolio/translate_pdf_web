import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTextEdits } from '@/pages/document/stores/useTextEdits'
import { editedPages, renderingPages } from '@/shared/utils/storage/editedPages'

const store = () => useTextEdits.getState()

beforeEach(() => {
  useTextEdits.setState({ runId: null, saves: {}, retries: {}, pendingPages: [], touched: false })
  localStorage.clear()
})

describe('useTextEdits', () => {
  it('opens a run once, from the pages still to update', () => {
    editedPages.set('r1', [3])
    store().open('r1')
    expect(store().pendingPages).toEqual([3])
    store().markEdited(1)
    store().open('r1')
    expect(store().pendingPages).toEqual([1, 3])
  })

  it('forgets the saves and the touch of the run it leaves', () => {
    store().open('r1')
    store().setSave('b1', 'saving')
    store().open('r2')
    expect(store()).toMatchObject({ runId: 'r2', saves: {}, retries: {}, touched: false })
  })

  it('records saves, retries and whether anything was touched', () => {
    const retry = vi.fn()
    store().setSave('b1', 'failed', retry)
    expect(store().retries.b1).toBe(retry)
    store().setSave('b2', 'saving')
    expect(store().saves).toEqual({ b1: 'failed', b2: 'saving' })
    store().setSave('b1', 'failed')
    expect(store().retries.b1).toBeUndefined()
    store().setSave('b1', null)
    expect(store().saves).toEqual({ b2: 'saving' })
    expect(store().touched).toBe(true)
  })

  it('ignores edits before a run is open, and pages already pending', () => {
    store().markEdited(1)
    expect(store().pendingPages).toEqual([])
    store().open('r2')
    store().markEdited(1)
    store().markEdited(1)
    expect(store().pendingPages).toEqual([1])
    expect(editedPages.get('r2')).toEqual([1])
  })

  it('keeps the pending pages sorted', () => {
    store().open('r2')
    store().markEdited(3)
    store().markEdited(1)
    expect(store().pendingPages).toEqual([1, 3])
  })

  it('moves submitted pages from pending to rendering', () => {
    store().open('r4')
    store().markEdited(1)
    store().markEdited(2)
    store().submitPages([1])
    expect(store().pendingPages).toEqual([2])
    expect(renderingPages.get('r4')).toEqual([1])
    expect(editedPages.get('r4')).toEqual([2])
  })

  it('ignores a submission before a run is open', () => {
    store().submitPages([1])
    expect(store().pendingPages).toEqual([])
    expect(localStorage.length).toBe(0)
  })

  it('settles pages only for the open run, once', () => {
    store().open('r3')
    store().markEdited(1)
    store().submitPages([1])
    store().settlePages('other', false)
    expect(store().pendingPages).toEqual([])
    store().settlePages('r3', false)
    expect(store().pendingPages).toEqual([1])
    store().settlePages('r3', false)
    expect(store().pendingPages).toEqual([1])
  })

  it('drops the submitted pages once the render succeeded', () => {
    store().open('r5')
    store().markEdited(2)
    store().submitPages([2])
    store().settlePages('r5', true)
    expect(store().pendingPages).toEqual([])
    expect(renderingPages.get('r5')).toEqual([])
    expect(editedPages.get('r5')).toEqual([])
  })
})
