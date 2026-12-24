import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StartFailureAlert from '@/pages/tools/ocr/components/StartFailureAlert'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import type { Problem } from '@/shared/models/api'
import { ApiError } from '@/shared/utils/api/ApiError'
import { errorMessage } from '@/shared/utils/api/errorMessage'
import { makeFile } from '@support/factories'
import { renderPage } from '@support/renderPage'

const problem = (code: string, status: number) => ({ type: 'about:blank', title: 'x', status, code, errors: [] }) as unknown as Problem
const show = (error: unknown, stored: ReturnType<typeof makeFile> | null = null) =>
  renderPage(<StartFailureAlert failure={{ error, stored: stored as never }} />, { path: '/tools/ocr' })

describe('StartFailureAlert', () => {
  it('says it could not start, and why', async () => {
    const error = new Error('offline')
    await show(error)
    expect(screen.getByText(OCR_COPY.startFailed)).toBeInTheDocument()
    expect(screen.getByText(errorMessage(error))).toBeInTheDocument()
  })

  it('says the document is stored anyway, when it is', async () => {
    await show(new Error('offline'), makeFile())
    expect(screen.getByText(OCR_COPY.storedAnyway)).toBeInTheDocument()
  })

  it('says nothing of the document when it is not stored', async () => {
    await show(new Error('offline'))
    expect(screen.queryByText(OCR_COPY.storedAnyway)).not.toBeInTheDocument()
  })

  it('links to the model settings when the fix is there', async () => {
    await show(new ApiError(409, problem('llm_settings_required', 409), null))
    expect(screen.getByRole('link', { name: OCR_COPY.openModels })).toHaveAttribute('href', '/models')
    expect(screen.queryByRole('link', { name: OCR_COPY.openStorage })).not.toBeInTheDocument()
  })

  it('links to the storage when it is full', async () => {
    await show(new ApiError(507, problem('storage_full', 507), null))
    expect(screen.getByRole('link', { name: OCR_COPY.openStorage })).toHaveAttribute('href', '/storage')
    expect(screen.queryByRole('link', { name: OCR_COPY.openModels })).not.toBeInTheDocument()
  })

  it('offers no link for any other API error', async () => {
    await show(new ApiError(500, problem('internal_error', 500), null))
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('offers no link for an error that is not the API’s', async () => {
    await show(new TypeError('Failed to fetch'))
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
