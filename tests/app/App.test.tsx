import { useQueryClient } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '@/app/App'
import { queryClient } from '@/app/queryClient'

// A router of one page that says which query client it can reach.
vi.mock('@/app/router', async () => {
  const { createMemoryHistory, createRootRoute, createRouter } = await import('@tanstack/react-router')
  const Probe = () => <p>{useQueryClient() === queryClient ? 'has the app’s query client' : 'has another client'}</p>
  return { router: createRouter({ routeTree: createRootRoute({ component: Probe }), history: createMemoryHistory() }) }
})

describe('App', () => {
  it('renders the router inside the app’s query client', async () => {
    render(<App />)
    expect(await screen.findByText('has the app’s query client')).toBeInTheDocument()
  })
})
