import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Table from '@/shared/components/ui/Table'

describe('Table', () => {
  type Row = { id: string; name: string; size: number }
  const rows: Row[] = [{ id: '1', name: 'one', size: 5 }, { id: '2', name: 'two', size: 7 }]

  it('lists rows with labelled cells', () => {
    render(
      <Table
        caption="Documents"
        rows={rows}
        getRowKey={(row) => row.id}
        density="compact"
        className="x"
        columns={[
          { id: 'name', header: 'Name', primary: true, cell: (row) => row.name },
          { id: 'size', header: 'Size', align: 'end', cell: (row) => row.size },
          { id: 'actions', header: 'Actions', actions: true, hideHeader: true, cell: () => <button>Open</button> },
        ]}
      />,
    )
    expect(screen.getByRole('table', { name: 'Documents' })).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(screen.getByRole('cell', { name: 'one' })).toHaveAttribute('data-primary', 'true')
    expect(screen.getByRole('cell', { name: '5' })).toHaveAttribute('data-align', 'end')
    expect(screen.getAllByRole('button', { name: 'Open' })).toHaveLength(2)
  })

  it('has defaults for the optional column settings', () => {
    render(<Table caption="Plain" rows={rows} getRowKey={(row) => row.id} columns={[{ id: 'name', header: 'Name', cell: (row) => row.name }]} />)
    expect(screen.getByRole('cell', { name: 'one' })).toHaveAttribute('data-primary', 'false')
    expect(screen.getByRole('cell', { name: 'one' })).toHaveAttribute('data-actions', 'false')
  })
})
