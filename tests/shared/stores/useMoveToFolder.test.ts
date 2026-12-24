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
})
