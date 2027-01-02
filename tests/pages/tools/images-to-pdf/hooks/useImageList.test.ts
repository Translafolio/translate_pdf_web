import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { IMAGES_COPY } from '@/pages/tools/images-to-pdf/constants/imagesCopy'
import { useImageList } from '@/pages/tools/images-to-pdf/hooks/useImageList'

const png = (name: string, type = 'image/png') => new File(['x'], name, { type })
const names = (hook: { current: ReturnType<typeof useImageList> }) => hook.current.items.map((item) => item.file.name)

beforeEach(() => {
  let counter = 0
  vi.spyOn(crypto, 'randomUUID').mockImplementation(
    () => `id-${++counter}` as `${string}-${string}-${string}-${string}-${string}`,
  )
})

describe('useImageList', () => {
  it('starts empty, with nothing selected', () => {
    const { result } = renderHook(() => useImageList())
    expect(result.current).toMatchObject({ items: [], selected: null, problem: null })
  })

  it('adds images, and selects the first', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('one.png'), png('two.jpg', 'image/jpeg'), png('three.webp', 'image/webp')]))
    expect(names(result)).toEqual(['one.png', 'two.jpg', 'three.webp'])
    expect(result.current.selected?.file.name).toBe('one.png')
    expect(result.current.items.map((item) => item.quarterTurns)).toEqual([0, 0, 0])
    expect(result.current.problem).toBeNull()
  })

  it('keeps the selection when more are added', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('one.png'), png('two.png')]))
    act(() => result.current.select('id-2'))
    act(() => result.current.add([png('three.png')]))
    expect(names(result)).toEqual(['one.png', 'two.png', 'three.png'])
    expect(result.current.selected?.file.name).toBe('two.png')
  })

  it('leaves out files that are not images, and says so', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('notes.txt', 'text/plain'), png('one.png')]))
    expect(names(result)).toEqual(['one.png'])
    expect(result.current.problem).toBe(IMAGES_COPY.notImage)
  })

  it('says so when none of the files is an image, and adds nothing', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('only.txt', 'text/plain')]))
    expect(result.current.items).toEqual([])
    expect(result.current.selected).toBeNull()
    expect(result.current.problem).toBe(IMAGES_COPY.notImage)
  })

  it('forgets the problem when the next files are fine', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('notes.txt', 'text/plain')]))
    act(() => result.current.add([png('one.png')]))
    expect(result.current.problem).toBeNull()
  })

  it('takes at most 100 images, and says so', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add(Array.from({ length: 101 }, (_, index) => png(`i${index}.png`))))
    expect(result.current.items).toHaveLength(100)
    expect(result.current.problem).toBe(IMAGES_COPY.tooMany(100))
    act(() => result.current.add([png('extra.png')]))
    expect(result.current.items).toHaveLength(100)
    expect(result.current.problem).toBe(IMAGES_COPY.tooMany(100))
  })

  it('moves an image, and leaves the order at the ends', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('a.png'), png('b.png'), png('c.png')]))
    act(() => result.current.move('id-1', 1))
    expect(names(result)).toEqual(['b.png', 'a.png', 'c.png'])
    act(() => result.current.move('id-3', 1))
    expect(names(result)).toEqual(['b.png', 'a.png', 'c.png'])
    act(() => result.current.move('id-3', -1))
    expect(names(result)).toEqual(['b.png', 'c.png', 'a.png'])
  })

  it('turns an image a quarter at a time, without ever turning back', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('a.png'), png('b.png')]))
    for (let turn = 0; turn < 5; turn += 1) act(() => result.current.rotate('id-1'))
    expect(result.current.items.map((item) => item.quarterTurns)).toEqual([5, 0])
  })

  it('removes an image, and clears the problem', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('notes.txt', 'text/plain'), png('a.png'), png('b.png')]))
    act(() => result.current.remove('id-2'))
    expect(names(result)).toEqual(['a.png'])
    expect(result.current.problem).toBeNull()
  })

  it('selects the first image when the selected one is removed, or none when it was the last', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('a.png'), png('b.png'), png('c.png')]))
    act(() => result.current.select('id-2'))
    act(() => result.current.remove('id-2'))
    expect(result.current.selected?.file.name).toBe('a.png')
    act(() => result.current.remove('id-3'))
    act(() => result.current.remove('id-1'))
    expect(result.current.selected).toBeNull()
  })

  it('keeps the selection when another image is removed', () => {
    const { result } = renderHook(() => useImageList())
    act(() => result.current.add([png('a.png'), png('b.png')]))
    act(() => result.current.remove('id-2'))
    expect(result.current.selected?.file.name).toBe('a.png')
  })
})
