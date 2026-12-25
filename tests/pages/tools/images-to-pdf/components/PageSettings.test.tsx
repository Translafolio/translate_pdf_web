import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PageSettings from '@/pages/tools/images-to-pdf/components/PageSettings'
import { IMAGES_COPY } from '@/pages/tools/images-to-pdf/constants/imagesCopy'
import type { PageSetup } from '@/pages/tools/images-to-pdf/models/imageItem'

const setup: PageSetup = { size: 'a4', orientation: 'portrait', margin: 'small', name: '' }
const show = (changes: Partial<PageSetup> = {}) => {
  const onChange = vi.fn()
  render(<PageSettings setup={{ ...setup, ...changes }} defaultName="holiday.pdf" onChange={onChange} />)
  return onChange
}

describe('PageSettings', () => {
  it('shows the current setup', () => {
    show({ orientation: 'landscape', name: 'My album' })
    expect(screen.getByRole('combobox', { name: IMAGES_COPY.size })).toHaveTextContent('A4')
    expect(screen.getByRole('radio', { name: IMAGES_COPY.landscape })).toBeChecked()
    expect(screen.getByRole('slider', { name: IMAGES_COPY.margin })).toHaveAttribute('aria-valuetext', IMAGES_COPY.margins.small)
    expect(screen.getByRole('textbox', { name: IMAGES_COPY.name })).toHaveValue('My album')
  })

  it('suggests the name the PDF gets when none is typed', () => {
    show()
    expect(screen.getByRole('textbox', { name: IMAGES_COPY.name })).toHaveAttribute('placeholder', 'holiday.pdf')
  })

  it('changes the page size', async () => {
    const onChange = show()
    await userEvent.click(screen.getByRole('combobox', { name: IMAGES_COPY.size }))
    await userEvent.click(await screen.findByRole('option', { name: /Letter/ }))
    expect(onChange).toHaveBeenCalledWith({ ...setup, size: 'letter' })
  })

  it('changes the orientation', async () => {
    const onChange = show()
    await userEvent.click(screen.getByRole('radio', { name: IMAGES_COPY.landscape }))
    expect(onChange).toHaveBeenCalledWith({ ...setup, orientation: 'landscape' })
  })

  it('changes the margin, from none to large', async () => {
    const onChange = show()
    const margin = screen.getByRole('slider', { name: IMAGES_COPY.margin })
    margin.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenLastCalledWith({ ...setup, margin: 'large' })
    await userEvent.keyboard('{Home}')
    expect(onChange).toHaveBeenLastCalledWith({ ...setup, margin: 'none' })
  })

  it('changes the name', async () => {
    const onChange = show()
    await userEvent.type(screen.getByRole('textbox', { name: IMAGES_COPY.name }), 'A')
    expect(onChange).toHaveBeenCalledWith({ ...setup, name: 'A' })
  })

  it('takes a name of at most 200 characters', () => {
    show()
    expect(screen.getByRole('textbox', { name: IMAGES_COPY.name })).toHaveAttribute('maxlength', '200')
  })
})
