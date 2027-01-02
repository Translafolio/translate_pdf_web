import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePdfDrop } from '@/shared/hooks/usePdfDrop'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('usePdfDrop', () => {
  const drag = (types: string[], files: File[] = []) => ({ dataTransfer: { types, files } })
  const Probe = ({ onFile }: { onFile: (file: File | File[]) => void }) => {
    const { isDragging, handlers } = usePdfDrop(onFile)
    return <div data-testid="zone" data-dragging={isDragging} {...handlers} />
  }
  const zone = () => screen.getByTestId('zone')

  it('shows a drag of files until the last child is left, and gives the first dropped file', () => {
    const onFile = vi.fn()
    render(<Probe onFile={onFile} />)
    fireEvent.dragEnter(zone(), drag(['Files']))
    fireEvent.dragEnter(zone(), drag(['Files']))
    expect(zone().dataset.dragging).toBe('true')
    fireEvent.dragLeave(zone(), drag(['Files']))
    expect(zone().dataset.dragging).toBe('true')
    fireEvent.dragLeave(zone(), drag(['Files']))
    expect(zone().dataset.dragging).toBe('false')

    const file = new File(['x'], 'a.pdf')
    fireEvent.dragEnter(zone(), drag(['Files']))
    fireEvent.drop(zone(), drag(['Files'], [file]))
    expect(onFile).toHaveBeenCalledWith(file)
    fireEvent.drop(zone(), drag(['Files'], [file, file]))
    expect(onFile).toHaveBeenLastCalledWith([file, file])
    expect(zone().dataset.dragging).toBe('false')
  })

  it('does not count a leave that has no enter', () => {
    render(<Probe onFile={vi.fn()} />)
    fireEvent.dragLeave(zone(), drag(['Files']))
    fireEvent.dragEnter(zone(), drag(['Files']))
    expect(zone().dataset.dragging).toBe('true')
  })

  it('lets the browser have anything that is not a file', () => {
    const onFile = vi.fn()
    render(<Probe onFile={onFile} />)
    fireEvent.dragEnter(zone(), drag(['text/plain']))
    fireEvent.dragLeave(zone(), drag(['text/plain']))
    fireEvent.drop(zone(), drag(['text/plain']))
    expect(zone().dataset.dragging).toBe('false')
    expect(onFile).not.toHaveBeenCalled()
  })

  it('allows dropping files, and ignores a drop of nothing', () => {
    const onFile = vi.fn()
    render(<Probe onFile={onFile} />)
    expect(fireEvent.dragOver(zone(), drag(['Files']))).toBe(false)
    expect(fireEvent.dragOver(zone(), drag(['text/plain']))).toBe(true)
    fireEvent.drop(zone(), drag(['Files'], []))
    expect(onFile).not.toHaveBeenCalled()
  })
})
