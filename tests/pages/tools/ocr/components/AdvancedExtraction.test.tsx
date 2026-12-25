import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import AdvancedExtraction from '@/pages/tools/ocr/components/AdvancedExtraction'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import type { ExtractFormValues } from '@/pages/tools/ocr/models/extractForm'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'

const Harness = ({ noCache, onValue }: { noCache: boolean; onValue: (value: boolean) => void }) => {
  const { control } = useForm<ExtractFormValues>({ defaultValues: { noCache } })
  const value = useWatch({ control, name: 'noCache' })
  useEffect(() => onValue(value), [onValue, value])
  return <AdvancedExtraction control={control} />
}

describe('AdvancedExtraction', () => {
  it('is folded away by default, under the advanced settings', () => {
    const { container } = render(<Harness noCache={false} onValue={vi.fn()} />)
    expect(screen.getByText(TRANSLATE_LABELS.advanced)).toBeInTheDocument()
    expect(container.querySelector('details')).not.toHaveAttribute('open')
  })

  it('offers reading everything again, with what it means', () => {
    render(<Harness noCache={false} onValue={vi.fn()} />)
    expect(screen.getByRole('switch', { name: OCR_COPY.noCache })).not.toBeChecked()
    expect(screen.getByText(OCR_COPY.noCacheHint)).toBeInTheDocument()
  })

  it('shows that it is on', () => {
    render(<Harness noCache onValue={vi.fn()} />)
    expect(screen.getByRole('switch', { name: OCR_COPY.noCache })).toBeChecked()
  })

  it('turns it on and off in the form', async () => {
    const onValue = vi.fn()
    render(<Harness noCache={false} onValue={onValue} />)
    await userEvent.click(screen.getByRole('switch', { name: OCR_COPY.noCache }))
    expect(onValue).toHaveBeenLastCalledWith(true)
    await userEvent.click(screen.getByRole('switch', { name: OCR_COPY.noCache }))
    expect(onValue).toHaveBeenLastCalledWith(false)
  })
})
