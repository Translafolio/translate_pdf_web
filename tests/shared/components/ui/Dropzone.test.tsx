import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Dropzone from '@/shared/components/ui/Dropzone'

const pdf = (name = 'a.pdf') => new File(['x'], name, { type: 'application/pdf' })

describe('Dropzone', () => {
  const drag = (types: string[], files: File[] = []) => ({ dataTransfer: { types, files } })
  const zone = (container: HTMLElement) => container.firstElementChild as HTMLElement

  it('hands over the chosen file, and clears the input so the same file can be chosen again', async () => {
    const onFiles = vi.fn()
    const { container } = render(<Dropzone title="Drop a PDF" description="Up to 50 MB" accept="application/pdf" onFiles={onFiles} />)
    const input = container.querySelector('input') as HTMLInputElement
    expect(input).toHaveAccessibleDescription('Up to 50 MB')
    await userEvent.upload(input, [pdf('a.pdf'), pdf('b.pdf')])
    expect(onFiles).toHaveBeenCalledTimes(1)
    expect(onFiles.mock.calls[0][0].map((f: File) => f.name)).toEqual(['a.pdf'])
    expect(input.value).toBe('')
  })

  it('takes several files when it is told to', async () => {
    const onFiles = vi.fn()
    const { container } = render(<Dropzone title="Drop PDFs" multiple onFiles={onFiles} />)
    expect(screen.getByText(/Choose files/)).toBeInTheDocument()
    const input = container.querySelector('input') as HTMLInputElement
    expect(input).not.toHaveAttribute('aria-describedby')
    await userEvent.upload(input, [pdf('a.pdf'), pdf('b.pdf')])
    expect(onFiles.mock.calls[0][0]).toHaveLength(2)
  })

  it('shows a drag of files, and ends it on leaving or dropping', () => {
    const onFiles = vi.fn()
    const { container } = render(<Dropzone title="Drop" onFiles={onFiles} />)
    const el = zone(container)
    fireEvent.dragEnter(el, drag(['Files']))
    expect(el).toHaveAttribute('data-dragging', 'true')
    // jsdom has no DragEvent, so the related target is set by hand.
    const inside = createEvent.dragLeave(el, drag(['Files']))
    Object.defineProperty(inside, 'relatedTarget', { value: el.querySelector('p') })
    fireEvent(el, inside)
    expect(el).toHaveAttribute('data-dragging', 'true')
    fireEvent.dragLeave(el, drag(['Files']))
    expect(el).toHaveAttribute('data-dragging', 'false')
    fireEvent.dragOver(el, drag(['Files']))
    const file = pdf()
    fireEvent.drop(el, drag(['Files'], [file, pdf('b.pdf')]))
    expect(el).toHaveAttribute('data-dragging', 'false')
    expect(onFiles).toHaveBeenCalledWith([file])
  })

  it('ignores a drag of anything else, and a drop of nothing', () => {
    const onFiles = vi.fn()
    const { container } = render(<Dropzone title="Drop" onFiles={onFiles} />)
    const el = zone(container)
    fireEvent.dragEnter(el, drag(['text/plain']))
    expect(el).toHaveAttribute('data-dragging', 'false')
    fireEvent.drop(el, drag(['text/plain'], []))
    expect(onFiles).not.toHaveBeenCalled()
  })

  it('takes nothing while disabled', () => {
    const onFiles = vi.fn()
    const { container } = render(<Dropzone title="Drop" disabled onFiles={onFiles} />)
    fireEvent.drop(zone(container), drag(['Files'], [pdf()]))
    expect(onFiles).not.toHaveBeenCalled()
    expect(container.querySelector('input')).toBeDisabled()
  })

  it('ignores a change event without files', () => {
    const onFiles = vi.fn()
    const { container } = render(<Dropzone title="Drop" onFiles={onFiles} />)
    fireEvent.change(container.querySelector('input') as HTMLInputElement)
    expect(onFiles).not.toHaveBeenCalled()
  })
})
