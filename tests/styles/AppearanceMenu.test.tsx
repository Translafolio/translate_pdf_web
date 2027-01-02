import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import AppearanceMenu from '@/styles/AppearanceMenu'

it('offers independent mode and accent choices from the keyboard', async () => {
  const user = userEvent.setup()
  render(
    <ChakraProvider value={defaultSystem}>
      <AppearanceMenu />
    </ChakraProvider>,
  )
  await user.tab()
  await user.keyboard('{Enter}')
  const dark = await screen.findByRole('button', { name: /dark/i })
  const purple = screen.getByRole('button', { name: /purple/i })
  await user.click(dark)
  await user.click(purple)
  expect(dark).toHaveAttribute('aria-pressed', 'true')
  expect(purple).toHaveAttribute('aria-pressed', 'true')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
