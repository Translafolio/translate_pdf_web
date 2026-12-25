import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { validateTranslateSearch } from '@/app/searchParams'
import TranslatePage from '@/pages/translate/TranslatePage'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import { renderPage } from '@support/renderPage'

vi.mock('@/pages/translate/components/TranslateCard', () => ({ default: () => <p>empty card</p> }))
vi.mock('@/pages/translate/components/StoredTranslate', () => ({ default: ({ fileId }: { fileId: string }) => <p>{`stored card of ${fileId}`}</p> }))

const open = (url: string) => renderPage(<TranslatePage />, { path: '/translate', url, validateSearch: validateTranslateSearch })

describe('TranslatePage', () => {
  it('has a title, and the empty form for a new PDF', async () => {
    await open('/translate')
    expect(screen.getByRole('heading', { level: 1, name: TRANSLATE_LABELS.title })).toBeInTheDocument()
    expect(screen.getByText(TRANSLATE_LABELS.description)).toBeInTheDocument()
    expect(screen.getByText('empty card')).toBeInTheDocument()
  })

  it('loads the document in ?file', async () => {
    await open('/translate?file=file-1')
    expect(screen.getByText('stored card of file-1')).toBeInTheDocument()
    expect(screen.queryByText('empty card')).not.toBeInTheDocument()
  })

  it('starts the form over for another document', async () => {
    const { router } = await open('/translate?file=file-1')
    await router.navigate({ to: '/translate', search: { file: 'file-2' } })
    expect(await screen.findByText('stored card of file-2')).toBeInTheDocument()
  })
})
