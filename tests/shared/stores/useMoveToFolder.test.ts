import { beforeEach, describe, expect, it } from 'vitest'
import { makeFile } from '@support/factories'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'

beforeEach(() => useMoveToFolder.setState({ file: null }))

describe('useMoveToFolder', () => {
  it('opens for a file and closes', () => {
    const file = makeFile()
    useMoveToFolder.getState().show(file)
    expect(useMoveToFolder.getState().file).toBe(file)
    useMoveToFolder.getState().close()
    expect(useMoveToFolder.getState().file).toBeNull()
  })

  it('opens a one-file batch with that file as its description source', () => {
    const file = makeFile({ id: 'one' })
    useMoveToFolder.getState().showMany([file])
    expect(useMoveToFolder.getState()).toMatchObject({ file, files: [file] })
  })

  it('opens a multi-file batch without choosing one file as the description source', () => {
    const files = [makeFile({ id: 'one' }), makeFile({ id: 'two' })]
    useMoveToFolder.getState().showMany(files)
    expect(useMoveToFolder.getState()).toMatchObject({ file: null, files })
    useMoveToFolder.getState().close()
    expect(useMoveToFolder.getState()).toMatchObject({ file: null, files: [] })
  })
})
