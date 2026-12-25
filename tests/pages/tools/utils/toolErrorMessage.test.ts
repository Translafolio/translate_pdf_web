import { describe, expect, it } from 'vitest'
import { TOOL_RUN_ERRORS } from '@/pages/tools/constants/toolRunCopy'
import { toolErrorMessage } from '@/pages/tools/utils/toolErrorMessage'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import { ApiError } from '@/shared/utils/api/ApiError'

const failure = (code: string) => new ApiError(400, { type: 'about:blank', title: 'Bad', status: 400, code } as never, null)

describe('toolErrorMessage', () => {
  it('says the server did not accept the settings, for any number of files', () => {
    expect(toolErrorMessage(failure('invalid_request'), 1)).toBe(TOOL_RUN_ERRORS.refused)
    expect(toolErrorMessage(failure('invalid_request'), 3)).toBe(TOOL_RUN_ERRORS.refused)
  })

  it('names no single file when there are several', () => {
    expect(toolErrorMessage(failure('file_too_large'), 2)).toBe(TOOL_RUN_ERRORS.tooLarge)
    expect(toolErrorMessage(failure('invalid_pdf'), 2)).toBe(TOOL_RUN_ERRORS.invalidPdf)
  })

  it('uses the usual message for a single file', () => {
    expect(toolErrorMessage(failure('file_too_large'), 1)).toBe(PROBLEM_MESSAGES.file_too_large)
    expect(toolErrorMessage(failure('invalid_pdf'), 1)).toBe(PROBLEM_MESSAGES.invalid_pdf)
  })

  it('uses the usual message for an error without a say for several files', () => {
    expect(toolErrorMessage(failure('internal_error'), 2)).toBe(PROBLEM_MESSAGES.internal_error)
  })

  it('copes with an error that is not from the API', () => {
    expect(toolErrorMessage(new Error('boom'), 2)).toBeTruthy()
    expect(toolErrorMessage(new ApiError(502, null, null), 2)).toBeTruthy()
  })
})
