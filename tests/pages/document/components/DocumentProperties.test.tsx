import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DocumentProperties from '@/pages/document/components/DocumentProperties'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import { formatRelativeTime } from '@/shared/utils/format'
import { makeFile, makeRun } from '@support/factories'

const NOW = Date.parse('2026-06-10T12:00:00Z')
const file = makeFile({ page_count: 12, translated_pages: 4, size_bytes: 2048, created_at: '2026-06-09T12:00:00Z' })
const run = makeRun({ created_at: '2026-06-10T10:00:00Z' })

describe('DocumentProperties', () => {
  it('lists the properties of the document and its latest run', () => {
    render(<DocumentProperties file={file} latest={run} now={NOW} folder="Alpha" />)
    const properties = within(screen.getByLabelText(OVERVIEW_COPY.properties))
    expect(properties.getByText('12')).toBeInTheDocument()
    expect(properties.getByText('4 of 12')).toBeInTheDocument()
    expect(properties.getByText('2.0 KB')).toBeInTheDocument()
    expect(properties.getByText('JA→EN')).toBeInTheDocument()
    expect(properties.getByText('Alpha')).toBeInTheDocument()
    expect(properties.getByText(formatRelativeTime(file.created_at, NOW))).toHaveAttribute('datetime', file.created_at)
    expect(properties.getByText(formatRelativeTime(run.created_at, NOW))).toHaveAttribute('datetime', run.created_at)
  })

  it('shows dashes for a document that was never translated', () => {
    render(<DocumentProperties file={file} latest={null} now={NOW} folder={null} />)
    expect(screen.getAllByText(OVERVIEW_COPY.none)).toHaveLength(2)
  })
})
