import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RunModels from '@/pages/run/components/RunModels'
import { RUN_COPY } from '@/pages/run/constants/runCopy'
import { makeCredential, makeRun, translatedRun } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { createQueryWrapper } from '@support/queryWrapper'

const show = (run = translatedRun(), routes: Parameters<typeof mockGet>[0] = {}) => {
  mockGet({ '/llm-credentials': [makeCredential()], ...routes })
  return render(<RunModels run={run} />, { wrapper: createQueryWrapper().wrapper })
}
const table = () => within(screen.getByRole('table', { name: RUN_COPY.modelsCaption }))

describe('RunModels', () => {
  it('shows the model, credential and limits of each job', async () => {
    show()
    expect(screen.getByText(RUN_COPY.modelsText)).toBeInTheDocument()
    expect(await table().findByText('gpt-translate')).toBeInTheDocument()
    expect(table().getByText('gpt-layout')).toBeInTheDocument()
    expect((await table().findAllByText('Work OpenAI')).length).toBeGreaterThan(0)
    expect(table().getAllByText(RUN_COPY.context('128K')).length).toBeGreaterThan(0)
    expect(table().getByText(RUN_COPY.output('4K'))).toBeInTheDocument()
    expect(table().getByText(RUN_COPY.modelDefaults)).toBeInTheDocument()
  })

  it('names a credential that was deleted since', async () => {
    show()
    expect(await table().findByText(RUN_COPY.deletedCredential)).toBeInTheDocument()
  })

  it('leaves the credential empty until the credentials load, and when they could not', async () => {
    show(translatedRun(), { '/llm-credentials': () => new Promise(() => undefined) })
    expect(table().getAllByText(RUN_COPY.none).length).toBeGreaterThan(0)
    expect(table().queryByText('Work OpenAI')).not.toBeInTheDocument()
  })

  it('shows the tokens of each job, and the total under the table', async () => {
    show()
    expect(await table().findByText(RUN_COPY.tokensSplit('1,000', '500'))).toBeInTheDocument()
    expect(table().getByRole('columnheader', { name: RUN_COPY.tokens })).toBeInTheDocument()
    expect(table().getAllByText(RUN_COPY.none).length).toBeGreaterThan(0)
    expect(screen.getByText(/1,500 tokens/)).toBeInTheDocument()
  })

  it('has no tokens column for a run that recorded none', async () => {
    show(translatedRun({ token_usage: [] }))
    await table().findByText('gpt-translate')
    expect(table().queryByRole('columnheader', { name: RUN_COPY.tokens })).not.toBeInTheDocument()
  })

  it('has no rows for a run without model settings', () => {
    show(makeRun({ status: 'completed' }))
    expect(table().queryByText('gpt-4o')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: RUN_COPY.models })).toBeInTheDocument()
  })

  it('copes with credentials that failed to load', () => {
    show(translatedRun(), { '/llm-credentials': new Failure(500) })
    expect(table().getAllByText(RUN_COPY.none).length).toBeGreaterThan(0)
  })
})
