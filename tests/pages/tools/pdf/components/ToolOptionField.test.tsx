import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ToolOptionField from '@/pages/tools/pdf/components/ToolOptionField'
import { PDF_TOOLS, PDF_TOOLS_COPY, ROTATION_ANGLES } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import type { PageCount, PdfToolId, PdfToolSettings } from '@/pages/tools/pdf/models/pdfTool'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'

const settings = (changes: Partial<PdfToolSettings> = {}): PdfToolSettings => ({ text: '', level: 'medium', angle: '90', turn: 'all', ...changes })
const tool = (id: PdfToolId) => PDF_TOOLS.find((candidate) => candidate.id === id)!
const show = (id: PdfToolId, changes: Partial<PdfToolSettings> = {}, pageCount: PageCount = null, error: string | null = null) => {
  const onChange = vi.fn()
  const { container } = render(<ToolOptionField tool={tool(id)} settings={settings(changes)} pageCount={pageCount} error={error} onChange={onChange} />)
  return { onChange, container }
}

describe('ToolOptionField', () => {
  it('asks for nothing when the tool has no setting', () => {
    const { container } = show('merge')
    expect(container).toBeEmptyDOMElement()
  })

  describe('the compression level', () => {
    it('shows the level, with what it means', () => {
      show('compress', { level: 'high' })
      const slider = screen.getByRole('slider', { name: tool('compress').optionLabel })
      expect(slider).toHaveAttribute('aria-valuetext', 'Strong')
      expect(screen.getByText(tool('compress').optionHint)).toBeInTheDocument()
    })

    it('changes the level', async () => {
      const { onChange } = show('compress')
      screen.getByRole('slider').focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(onChange).toHaveBeenCalledWith(settings({ level: 'high' }))
    })
  })

  describe('the pages to split, reorder or extract', () => {
    it.each(['split', 'reorder', 'extract'] as const)('shows a text field for %s, with its hint', (id) => {
      show(id, { text: '1-2' })
      expect(screen.getByRole('textbox', { name: tool(id).optionLabel })).toHaveValue('1-2')
      expect(screen.getByText(tool(id).optionHint)).toBeInTheDocument()
    })

    it('changes the text', async () => {
      const { onChange } = show('split')
      await userEvent.type(screen.getByRole('textbox'), '5')
      expect(onChange).toHaveBeenCalledWith(settings({ text: '5' }))
    })

    it('says how many pages there are, once known', () => {
      show('split', {}, 12)
      expect(screen.getByText(`${tool('split').optionHint} ${TRANSLATE_LABELS.pageCountHint(12)}`)).toBeInTheDocument()
    })

    it('says it is counting the pages', () => {
      show('split', {}, 'counting')
      expect(screen.getByText(`${tool('split').optionHint} ${PDF_TOOLS_COPY.counting}`)).toBeInTheDocument()
    })

    it('says only the hint when the pages are not known', () => {
      show('split', {}, null)
      expect(screen.getByText(tool('split').optionHint)).toBeInTheDocument()
    })

    it('shows what is wrong with the text', () => {
      show('split', {}, null, 'Enter at least one page.')
      expect(screen.getByText('Enter at least one page.')).toBeInTheDocument()
    })

    it('does not turn off autocomplete or spell checking by chance', () => {
      show('split')
      expect(screen.getByRole('textbox')).toHaveAttribute('autocomplete', 'off')
      expect(screen.getByRole('textbox')).toHaveAttribute('spellcheck', 'false')
    })
  })

  describe('rotating', () => {
    it('shows the angle and the pages to turn', () => {
      show('rotate', { angle: '180' })
      expect(screen.getByRole('radio', { name: ROTATION_ANGLES[1]!.label })).toBeChecked()
      expect(screen.getByRole('radio', { name: TRANSLATE_LABELS.allPages })).toBeChecked()
    })

    it('changes the angle', async () => {
      const { onChange } = show('rotate')
      await userEvent.click(screen.getByRole('radio', { name: ROTATION_ANGLES[2]!.label }))
      expect(onChange).toHaveBeenCalledWith(settings({ angle: '270' }))
    })

    it('changes to turning some pages', async () => {
      const { onChange } = show('rotate')
      await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.listPages }))
      expect(onChange).toHaveBeenCalledWith(settings({ turn: 'some' }))
    })

    it('asks for no pages while all are turned', () => {
      show('rotate', { turn: 'all' })
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    })

    it('asks for the pages when only some are turned, with the page count and what is wrong', async () => {
      const { onChange } = show('rotate', { turn: 'some' }, 8, 'Enter at least one page.')
      const field = screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageList })
      expect(screen.getByText(`${tool('rotate').optionHint} ${TRANSLATE_LABELS.pageCountHint(8)}`)).toBeInTheDocument()
      expect(screen.getByText('Enter at least one page.')).toBeInTheDocument()
      await userEvent.type(field, '2')
      expect(onChange).toHaveBeenCalledWith(settings({ turn: 'some', text: '2' }))
    })
  })
})
