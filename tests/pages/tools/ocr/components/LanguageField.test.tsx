import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import LanguageField from '@/pages/tools/ocr/components/LanguageField'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import { Failure, mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

const languages = [{ code: 'ja-JP', name: 'Japanese' }, { code: 'en', name: 'English' }]
const field = () => screen.getByRole('button', { name: OCR_COPY.language })
const show = (value = '', error?: string) => {
  const onValueChange = vi.fn()
  return renderPage(<LanguageField value={value} onValueChange={onValueChange} error={error} />, { path: '/tools/ocr' }).then((view) => ({ ...view, onValueChange }))
}

describe('LanguageField', () => {
  it('says the languages are loading, and cannot be used yet', async () => {
    mockGet({ '/languages': () => new Promise(() => undefined) })
    await show()
    expect(field()).toHaveTextContent(OCR_COPY.languagesLoading)
    expect(field()).toBeDisabled()
  })

  it('asks to choose one, once loaded', async () => {
    mockGet({ '/languages': languages })
    await show()
    await waitFor(() => expect(field()).toBeEnabled())
    expect(field()).toHaveTextContent(OCR_COPY.languagePlaceholder)
  })

  it('shows the language that is chosen, by its name', async () => {
    mockGet({ '/languages': languages })
    await show('en')
    await waitFor(() => expect(field()).toHaveTextContent('English'))
  })

  it('treats a language that is not offered as not chosen', async () => {
    mockGet({ '/languages': languages })
    await show('xx')
    await waitFor(() => expect(field()).toBeEnabled())
    expect(field()).toHaveTextContent(OCR_COPY.languagePlaceholder)
  })

  it('chooses a language', async () => {
    mockGet({ '/languages': languages })
    const { onValueChange } = await show()
    await waitFor(() => expect(field()).toBeEnabled())
    await userEvent.click(field())
    await userEvent.click(await screen.findByRole('option', { name: 'Japanese' }))
    expect(onValueChange).toHaveBeenCalledWith('ja-JP')
  })

  it('shows what is wrong with the choice', async () => {
    mockGet({ '/languages': languages })
    await show('', 'Choose the language of the text.')
    expect(screen.getByText('Choose the language of the text.')).toBeInTheDocument()
  })

  it('says the languages could not load, and tries again', async () => {
    mockGet({ '/languages': new Failure(500) })
    await show()
    expect(await screen.findByText(TRANSLATE_LABELS.languagesFailed)).toBeInTheDocument()
    mockGet({ '/languages': languages })
    await userEvent.click(screen.getByRole('button', { name: OCR_COPY.retry }))
    await waitFor(() => expect(field()).toBeEnabled())
    expect(screen.queryByText(TRANSLATE_LABELS.languagesFailed)).not.toBeInTheDocument()
  })
})
