import { act, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { validateWorkspaceSearch } from '@/app/searchParams'
import { useWorkspaceState } from '@/pages/workspace/hooks/useWorkspaceState'
import type { Run } from '@/shared/models/api'
import { completedRun, makeRun } from '@support/factories'
import { renderHookInPage } from '@support/renderHookInPage'

const done = (id: string, changes: Partial<Run> = {}) => completedRun({ id, ...changes })
const partialRun = (id: string, pages: number[]) => done(id, { options: { ...makeRun().options, pages } })

const setup = (runs: Run[] | undefined, pageCount = 10, search = '') =>
  renderHookInPage(() => useWorkspaceState(runs, pageCount), {
    path: '/documents/$fileId/view',
    url: `/documents/file-1/view${search}`,
    validateSearch: validateWorkspaceSearch,
  })
const searchOf = (router: Awaited<ReturnType<typeof setup>>['router']) => router.state.location.search as Record<string, unknown>

describe('useWorkspaceState', () => {
  describe('the run and the view', () => {
    it('shows the newest run that has a translated PDF, in the translated view', async () => {
      const { result } = await setup([makeRun({ id: 'queued' }), done('newer'), done('older')])
      expect(result.current.translatedRun?.id).toBe('newer')
      expect(result.current.view).toBe('translated')
    })

    it('shows a run that is rendering again, as it has a PDF', async () => {
      const { result } = await setup([makeRun({ id: 'again', rendering: true }), done('older')])
      expect(result.current.translatedRun?.id).toBe('again')
    })

    it('shows the run that was chosen', async () => {
      const { result } = await setup([done('newer'), done('older')], 10, '?run=older')
      expect(result.current.translatedRun?.id).toBe('older')
    })

    it('ignores a chosen run that has no PDF, or does not exist', async () => {
      const first = await setup([makeRun({ id: 'queued' }), done('older')], 10, '?run=queued')
      expect(first.result.current.translatedRun?.id).toBe('older')
      const second = await setup([done('older')], 10, '?run=missing')
      expect(second.result.current.translatedRun?.id).toBe('older')
    })

    it('shows the original when nothing is translated', async () => {
      const { result } = await setup([makeRun()])
      expect(result.current.translatedRun).toBeNull()
      expect(result.current.view).toBe('original')
    })

    it('shows the original while the runs are loading', async () => {
      const { result } = await setup(undefined)
      expect(result.current.translatedRun).toBeNull()
      expect(result.current.view).toBe('original')
    })

    it('shows the view that was chosen', async () => {
      const { result } = await setup([done('a')], 10, '?view=split')
      expect(result.current.view).toBe('split')
    })

    it('shows the original even if another view was asked for, when nothing is translated', async () => {
      const { result } = await setup([makeRun()], 10, '?view=translated')
      expect(result.current.view).toBe('original')
    })
  })

  describe('zoom', () => {
    it('starts at 100%', async () => {
      const { result } = await setup([])
      expect(result.current).toMatchObject({ zoom: 100, canZoomIn: true, canZoomOut: true })
    })

    it('shows the zoom that was chosen', async () => {
      const { result } = await setup([], 10, '?zoom=150')
      expect(result.current.zoom).toBe(150)
    })

    it('zooms in and out one level at a time, in the address', async () => {
      const { result, router } = await setup([])
      act(() => result.current.zoomIn())
      await waitFor(() => expect(searchOf(router).zoom).toBe(125))
      act(() => result.current.zoomOut())
      await waitFor(() => expect(searchOf(router).zoom).toBe(100))
    })

    it('does not zoom past the ends, and says so', async () => {
      const smallest = await setup([], 10, '?zoom=50')
      expect(smallest.result.current).toMatchObject({ canZoomOut: false, canZoomIn: true })
      act(() => smallest.result.current.zoomOut())
      expect(searchOf(smallest.router).zoom).toBe(50)
      const largest = await setup([], 10, '?zoom=300')
      expect(largest.result.current).toMatchObject({ canZoomIn: false, canZoomOut: true })
      act(() => largest.result.current.zoomIn())
      expect(searchOf(largest.router).zoom).toBe(300)
    })

    it('sets the zoom', async () => {
      const { result, router } = await setup([])
      act(() => result.current.setZoom(200))
      await waitFor(() => expect(searchOf(router).zoom).toBe(200))
    })

    it('keeps the rest of the address when it changes, and replaces the entry in the history', async () => {
      const { result, router } = await setup([done('a')], 10, '?page=3&view=split')
      act(() => result.current.setZoom(200))
      await waitFor(() => expect(searchOf(router).zoom).toBe(200))
      expect(searchOf(router)).toMatchObject({ page: 3, view: 'split' })
      expect(router.history.length).toBe(1)
    })
  })

  describe('pages', () => {
    it('shows all the pages of the document, in the original', async () => {
      const { result } = await setup([makeRun()], 4)
      expect(result.current.pages).toEqual([1, 2, 3, 4])
      expect(result.current.partial).toBe(false)
    })

    it('shows all the pages of a run that translated them all', async () => {
      const { result } = await setup([done('a')], 4)
      expect(result.current).toMatchObject({ pages: [1, 2, 3, 4], translatedPages: [1, 2, 3, 4], partial: false })
    })

    it('shows only the translated pages of a partial run, in the translated view', async () => {
      const { result } = await setup([partialRun('a', [4, 2])], 5)
      expect(result.current).toMatchObject({ pages: [2, 4], translatedPages: [2, 4], partial: true, showAll: false })
    })

    it('shows all of them in the original view, though the run is partial', async () => {
      const { result } = await setup([partialRun('a', [2])], 3, '?view=original')
      expect(result.current.pages).toEqual([1, 2, 3])
      expect(result.current.partial).toBe(true)
    })

    it('shows all of them when asked to', async () => {
      const { result } = await setup([partialRun('a', [2])], 3, '?all=true')
      expect(result.current).toMatchObject({ pages: [1, 2, 3], showAll: true })
    })

    it('says which page it is on, from the address, or the first', async () => {
      expect((await setup([], 5, '?page=4')).result.current.page).toBe(4)
      expect((await setup([], 5)).result.current.page).toBe(1)
    })

    it('moves to the next page that shows, when the page is hidden', async () => {
      const { result } = await setup([partialRun('a', [2, 5])], 6, '?page=3')
      expect(result.current.page).toBe(5)
    })

    it('moves to the last page that shows, when the page is past them all', async () => {
      const { result } = await setup([partialRun('a', [2, 5])], 6, '?page=6')
      expect(result.current.page).toBe(5)
    })

    it('is on page 1 when there are no pages', async () => {
      const { result } = await setup([], 0)
      expect(result.current.page).toBe(1)
    })

    it('knows the page before and after, or none at the ends', async () => {
      const { result } = await setup([], 3, '?page=2')
      expect(result.current.neighbor(-1)).toBe(1)
      expect(result.current.neighbor(1)).toBe(3)
      const first = await setup([], 3, '?page=1')
      expect(first.result.current.neighbor(-1)).toBeNull()
      const last = await setup([], 3, '?page=3')
      expect(last.result.current.neighbor(1)).toBeNull()
    })

    it('skips the pages that are hidden', async () => {
      const { result } = await setup([partialRun('a', [2, 5])], 6, '?page=2')
      expect(result.current.neighbor(1)).toBe(5)
    })

    it('goes to a page, and says which', async () => {
      const { result, router } = await setup([], 5)
      let reached = 0
      act(() => void (reached = result.current.goTo(4)))
      expect(reached).toBe(4)
      await waitFor(() => expect(searchOf(router)).toMatchObject({ page: 4 }))
      expect(searchOf(router).all).toBeUndefined()
    })

    it('stays within the document when going to a page', async () => {
      const { result, router } = await setup([], 5)
      let reached = 0
      act(() => void (reached = result.current.goTo(99)))
      expect(reached).toBe(5)
      act(() => void (reached = result.current.goTo(-3)))
      expect(reached).toBe(1)
      await waitFor(() => expect(searchOf(router).page).toBe(1))
    })

    it('goes to page 1 of a document that has no pages', async () => {
      const { result } = await setup([], 0)
      let reached = 0
      act(() => void (reached = result.current.goTo(3)))
      expect(reached).toBe(1)
    })

    it('brings the untranslated pages back when going to a page that is hidden', async () => {
      const { result, router } = await setup([partialRun('a', [2])], 4)
      act(() => void result.current.goTo(3))
      await waitFor(() => expect(searchOf(router)).toMatchObject({ page: 3, all: true }))
    })

    it('shows or hides the pages that were not translated', async () => {
      const { result, router } = await setup([partialRun('a', [2])], 4)
      act(() => result.current.setShowAll(true))
      await waitFor(() => expect(searchOf(router).all).toBe(true))
      act(() => result.current.setShowAll(false))
      await waitFor(() => expect(searchOf(router).all).toBeUndefined())
    })

    it('records the page in view, but not when it is the one it is on', async () => {
      const { result, router } = await setup([], 5, '?page=2')
      act(() => result.current.setPage(2))
      expect(searchOf(router).page).toBe(2)
      act(() => result.current.setPage(4))
      await waitFor(() => expect(searchOf(router).page).toBe(4))
    })
  })

  describe('views and runs', () => {
    it('changes the view', async () => {
      const { result, router } = await setup([done('a')])
      act(() => result.current.setView('split'))
      await waitFor(() => expect(searchOf(router).view).toBe('split'))
    })

    it('shows another run, keeping the view, and showing all its pages', async () => {
      const { result, router } = await setup([done('a'), done('b')], 10, '?view=split&all=true')
      act(() => result.current.showRun(done('b')))
      await waitFor(() => expect(searchOf(router)).toMatchObject({ run: 'b', view: 'split' }))
      expect(searchOf(router).all).toBeUndefined()
    })

    it('shows a run in the translated view when the original was showing', async () => {
      const { result, router } = await setup([makeRun()], 10, '?view=original')
      act(() => result.current.showRun(done('b')))
      await waitFor(() => expect(searchOf(router)).toMatchObject({ run: 'b', view: 'translated' }))
    })
  })
})

