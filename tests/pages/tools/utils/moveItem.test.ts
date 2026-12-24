import { describe, expect, it } from 'vitest'
import { moveItem } from '@/pages/tools/utils/moveItem'

const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
const ids = (list: { id: string }[]) => list.map((item) => item.id)

describe('moveItem', () => {
  it('moves an item a place earlier', () => {
    expect(ids(moveItem(items, 'b', -1))).toEqual(['b', 'a', 'c'])
  })

  it('moves an item a place later', () => {
    expect(ids(moveItem(items, 'b', 1))).toEqual(['a', 'c', 'b'])
  })

  it('leaves the list as it was at the ends', () => {
    expect(moveItem(items, 'a', -1)).toBe(items)
    expect(moveItem(items, 'c', 1)).toBe(items)
  })

  it('leaves the list as it was for an item it does not have', () => {
    expect(moveItem(items, 'x', 1)).toBe(items)
  })

  it('does not change the list it was given', () => {
    moveItem(items, 'b', -1)
    expect(ids(items)).toEqual(['a', 'b', 'c'])
  })
})
