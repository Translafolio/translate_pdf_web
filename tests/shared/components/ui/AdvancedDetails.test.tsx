import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import AdvancedDetails from '@/shared/components/ui/AdvancedDetails'

const context = { failedAction: 'Sign in', message: 'Too many attempts. Try again later.' }

it('receives keyboard focus and toggles technical details', async () => {
  const user = userEvent.setup()
  render(<AdvancedDetails {...context} details={{ 'HTTP status': '429', 'Error code': 'too_many_attempts' }} />)
  const code = screen.getByText('too_many_attempts')
  expect(code).not.toBeVisible()
  await user.tab()
  expect(screen.getByText('Advanced details')).toHaveFocus()
  await user.click(screen.getByText('Advanced details'))
  expect(code).toBeVisible()
  expect(screen.getByText('429')).toBeVisible()
  await user.click(screen.getByText('Advanced details'))
  expect(code).not.toBeVisible()
})

it('omits the disclosure without useful diagnostics', () => {
  const { container, rerender } = render(<AdvancedDetails {...context} />)
  expect(container).toBeEmptyDOMElement()
  rerender(<AdvancedDetails {...context} details={{}} />)
  expect(container).toBeEmptyDOMElement()
})

it('copies the action, message and displayed rows as plain text and briefly confirms success', async () => {
  const user = userEvent.setup()
  render(<AdvancedDetails {...context} details={{ 'HTTP status': '429', 'Error code': 'too_many_attempts' }} />)
  await user.click(screen.getByText('Advanced details'))
  const button = await screen.findByRole('button', { name: 'Copy details' })
  expect(button).toHaveAttribute('type', 'button')
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
  vi.useFakeTimers()
  try {
    await act(async () => button.click())
    expect(write).toHaveBeenCalledWith(
      'Action: Sign in\nMessage: Too many attempts. Try again later.\nHTTP status: 429\nError code: too_many_attempts',
    )
    expect(button).toHaveTextContent('Copied')
    act(() => vi.advanceTimersByTime(2000))
    expect(button).toHaveTextContent('Copy details')
  } finally {
    vi.useRealTimers()
  }
})

it('keeps details available for manual copying and allows retry after clipboard denial', async () => {
  const user = userEvent.setup()
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('Denied'))
  const { rerender } = render(<AdvancedDetails {...context} details={{ 'Task ID': 'abc' }} />)
  await user.click(screen.getByText('Advanced details'))
  const button = await screen.findByRole('button', { name: 'Copy details' })
  await user.click(button)
  expect(screen.getByRole('status')).toHaveTextContent('copy them manually')
  expect(screen.getByText('abc')).toBeVisible()
  await user.click(button)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
  expect(button).toHaveTextContent('Copied')
  rerender(<AdvancedDetails {...context} details={{ 'Task ID': 'xyz' }} />)
  expect(screen.getByRole('button', { name: 'Copy details' })).toBeVisible()
})
