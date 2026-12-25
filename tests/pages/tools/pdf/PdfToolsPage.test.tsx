import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PDF_TOOLS, PDF_TOOLS_COPY } from '@/pages/tools/pdf/constants/pdfToolsCopy'
import PdfToolsPage from '@/pages/tools/pdf/PdfToolsPage'
import { renderPage } from '@support/renderPage'

type Guard = { markUnused: () => void; markUsed: () => void; isAsking: boolean }
const { seen } = vi.hoisted(() => ({ seen: {} as { flow?: { tool: { id: string }; guard: Guard; onClose: () => void }; keys: string[]; dialog?: { guard: Guard } } }))
vi.mock('@/pages/tools/pdf/components/PdfToolFlow', () => ({
  default: (props: NonNullable<typeof seen.flow>) => {
    seen.flow = props
    seen.keys.push(props.tool.id)
    return `flow-of-${props.tool.id}`
  },
}))
vi.mock('@/pages/tools/components/DiscardDialog', () => ({
  default: (props: { guard: Guard }) => {
    seen.dialog = props
    return null
  },
}))

const discard = (guard: unknown) => (guard as { discard: () => void }).discard()
const show = () => renderPage(<PdfToolsPage />, { path: '/tools/pdf' })
const open = async (title: string) => {
  await userEvent.click(screen.getByRole('button', { name: title }))
  return screen.findByRole('dialog', { name: title })
}

beforeEach(() => {
  seen.flow = undefined
  seen.dialog = undefined
  seen.keys = []
})

describe('PdfToolsPage', () => {
  it('has a title and a description', async () => {
    await show()
    expect(screen.getByRole('heading', { level: 1, name: PDF_TOOLS_COPY.title })).toBeInTheDocument()
    expect(screen.getByText(PDF_TOOLS_COPY.description)).toBeInTheDocument()
  })

  it('has a card for each of the six tools', async () => {
    await show()
    expect(PDF_TOOLS).toHaveLength(6)
    for (const tool of PDF_TOOLS) {
      expect(screen.getByRole('button', { name: tool.title })).toBeInTheDocument()
      expect(screen.getByText(tool.text)).toBeInTheDocument()
    }
  })

  it('opens no tool at first', async () => {
    await show()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(seen.flow).toBeUndefined()
  })

  it.each(PDF_TOOLS.map((tool) => [tool.id, tool.title, tool.text]))('opens %s in a dialog that is named and described', async (id, title, text) => {
    await show()
    const dialog = await open(title as string)
    expect(dialog).toHaveAccessibleDescription(text as string)
    expect(screen.getByText(`flow-of-${id}`)).toBeInTheDocument()
    expect(seen.flow?.tool.id).toBe(id)
  })

  it('starts each tool afresh, nothing of the one before kept', async () => {
    await show()
    await open('Merge')
    seen.flow?.onClose()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await open('Split')
    expect(seen.keys).toEqual(expect.arrayContaining(['merge', 'split']))
    expect(screen.queryByText('flow-of-merge')).not.toBeInTheDocument()
  })

  it('closes the dialog when the tool is done', async () => {
    await show()
    await open('Merge')
    seen.flow?.onClose()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes the dialog with Escape', async () => {
    await show()
    await open('Merge')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('shares one guard between the tool and the question about discarding', async () => {
    await show()
    await open('Merge')
    expect(seen.dialog?.guard).toBe(seen.flow?.guard)
  })

  it('asks before closing a tool whose result nobody used', async () => {
    await show()
    await open('Merge')
    const { guard } = seen.flow!
    guard.markUnused()
    seen.flow?.onClose()
    await waitFor(() => expect(seen.dialog?.guard.isAsking).toBe(true))
    expect(screen.getByRole('dialog', { name: 'Merge' })).toBeInTheDocument()
  })

  it('closes once told to discard the result', async () => {
    await show()
    await open('Merge')
    seen.flow?.guard.markUnused()
    seen.flow?.onClose()
    await waitFor(() => expect(seen.dialog?.guard.isAsking).toBe(true))
    discard(seen.dialog?.guard)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes at once when the result was used', async () => {
    await show()
    await open('Merge')
    seen.flow?.guard.markUnused()
    seen.flow?.guard.markUsed()
    seen.flow?.onClose()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(seen.dialog?.guard.isAsking).toBe(false)
  })
})
