import { beforeEach, describe, expect, it } from 'vitest'
import { useTextEdits } from '@/pages/workspace/stores/useTextEdits'
import { editedPages, renderingPages } from '@/shared/utils/storage/editedPages'

const store = () => useTextEdits.getState()

beforeEach(() => {
  useTextEdits.setState({ runId: null, previews: {}, pendingPages: [] })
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

  it('remembers only the position printed in each PDF until that page is rendered', () => {
    const box = { x: 1, y: 2, width: 3, height: 4 }
    store().open('one')
    store().rememberPreview('one', 2, 'a', box)
    store().rememberPreview('one', 2, 'a', { ...box, x: 7 })
    store().rememberPreview('one', 2, 'b', null)
    store().rememberPreview('two', 1, 'c', box)
    expect(store().previews).toEqual({ 2: { a: box, b: null } })
    store().open('two')
    expect(store().previews).toEqual({ 1: { c: box } })
    store().open('one')
    store().submitPages([2])
    store().settlePages('one', false)
    expect(store().previews).toEqual({ 2: { a: box, b: null } })
    store().submitPages([2])
    store().settlePages('one', true)
    expect(store().previews).toEqual({})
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
