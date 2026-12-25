import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TOOLS_COPY } from '@/pages/tools/constants/toolsCopy'
import ToolsPage from '@/pages/tools/ToolsPage'
import { renderPage } from '@support/renderPage'

describe('ToolsPage', () => {
  it('has a title and a card for each tool', async () => {
    await renderPage(<ToolsPage />, { path: '/tools' })
    expect(screen.getByRole('heading', { level: 1, name: TOOLS_COPY.title })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(TOOLS_COPY.tools.length)
    for (const tool of TOOLS_COPY.tools) expect(screen.getByText(tool.text)).toBeInTheDocument()
  })

  it('links to each tool', async () => {
    await renderPage(<ToolsPage />, { path: '/tools' })
    const hrefs = Object.fromEntries(TOOLS_COPY.tools.map((tool) => [tool.title, screen.getByRole('link', { name: tool.title }).getAttribute('href')]))
    expect(hrefs).toEqual({
      'Translate a document': '/translate',
      OCR: '/tools/ocr',
      'Images to PDF': '/tools/images-to-pdf',
      'PDF tools': '/tools/pdf',
    })
  })
})
