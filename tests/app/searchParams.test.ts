import { describe, expect, it } from 'vitest'
import {
  validateActivitySearch,
  validateDashboardSearch,
  validateDocumentsSearch,
  validateOcrSearch,
  validateSignInSearch,
  validateStorageSearch,
  validateTranslateSearch,
  validateWorkspaceSearch,
} from '@/app/searchParams'

describe('search parameters', () => {
  it('keeps only valid values', () => {
    expect(validateSignInSearch({ redirect: '/documents' })).toEqual({ redirect: '/documents' })
    expect(validateSignInSearch({ redirect: '  ' })).toEqual({ redirect: undefined })
    expect(validateSignInSearch({ redirect: 4 })).toEqual({ redirect: undefined })
    expect(validateDocumentsSearch({ q: 'x', status: 'failed', folder: 'f1', view: 'mosaic' })).toEqual({
      q: 'x',
      status: 'failed',
      folder: 'f1',
      view: 'mosaic',
    })
    expect(validateDocumentsSearch({ status: 'nope', view: 'grid' })).toEqual({
      q: undefined,
      status: undefined,
      folder: undefined,
      view: undefined,
    })
    expect(validateTranslateSearch({ file: 'a' })).toEqual({ file: 'a' })
    expect(validateTranslateSearch({})).toEqual({ file: undefined })
    expect(validateOcrSearch({ file: 'a' })).toEqual({ file: 'a' })
    expect(validateDashboardSearch({ period: 'month' })).toEqual({ period: 'month' })
    expect(validateDashboardSearch({ period: 'year' })).toEqual({ period: undefined })
    expect(validateActivitySearch({ status: 'running' })).toEqual({ status: 'running' })
    expect(validateActivitySearch({ status: 'translated' })).toEqual({ status: undefined })
    expect(validateStorageSearch({ sort: 'name', q: 'x', view: 'list' })).toEqual({
      sort: 'name',
      q: 'x',
      view: 'list',
    })
    expect(validateStorageSearch({ sort: 'x', q: '', view: 'grid' })).toEqual({
      sort: undefined,
      q: undefined,
      view: undefined,
    })
  })

  it('reads the workspace’s view from the link', () => {
    expect(validateWorkspaceSearch({ view: 'split', page: '3', zoom: '150', run: 'r1', all: true })).toEqual({
      view: 'split',
      page: 3,
      zoom: 150,
      run: 'r1',
      all: true,
    })
    expect(validateWorkspaceSearch({ view: 'x', page: 0, zoom: 130, all: 'true' })).toEqual({
      view: undefined,
      page: undefined,
      zoom: undefined,
      run: undefined,
      all: undefined,
    })
    expect(validateWorkspaceSearch({ page: 1501, zoom: 1001 })).toMatchObject({ page: undefined, zoom: undefined })
    expect(validateWorkspaceSearch({ page: 1.5 })).toMatchObject({ page: undefined })
    expect(validateWorkspaceSearch({ page: 7, zoom: 50 })).toMatchObject({ page: 7, zoom: 50 })
  })
})
