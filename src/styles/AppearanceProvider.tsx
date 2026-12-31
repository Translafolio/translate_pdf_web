import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { Global } from '@emotion/react'
import { useLayoutEffect, type ReactNode } from 'react'
import { useMediaQuery } from '../shared/hooks/useMediaQuery'
import { useAppearance } from './appearance'

const defaults = {
  // Raised surfaces use adjacent grays so the document remains the brightest element.
  'html.dark': defaultSystem.css({
    '--chakra-colors-bg': '{colors.gray.900}',
    '--chakra-colors-bg-panel': 'color-mix(in srgb, {colors.gray.900} 55%, {colors.gray.800})',
    '--chakra-colors-bg-subtle': 'color-mix(in srgb, {colors.gray.900} 75%, {colors.gray.800})',
    '--chakra-colors-bg-muted': '{colors.gray.800}',
    '--chakra-colors-bg-emphasized': '{colors.gray.700}',
    '--chakra-colors-fg': '{colors.gray.200}',
    '--chakra-colors-fg-muted': 'color-mix(in srgb, {colors.gray.400} 75%, {colors.gray.300})',
    '--chakra-colors-border': 'color-mix(in srgb, {colors.gray.800} 45%, {colors.gray.700})',
    '--chakra-colors-border-emphasized': '{colors.gray.600}',
  }),
  body: defaultSystem.css({ fontSize: 'sm', minHeight: '100svh', bg: 'bg', color: 'fg' }),
  'h1, h2, h3, h4': defaultSystem.css({ fontWeight: 'semibold', lineHeight: 'shorter', textWrap: 'balance' }),
  a: defaultSystem.css({ color: 'colorPalette.fg', textUnderlineOffset: '2px' }),
  button: defaultSystem.css({ cursor: 'pointer', _disabled: { cursor: 'not-allowed' } }),
  ':focus-visible': defaultSystem.css({ outline: '2px solid {colors.colorPalette.focusRing}', outlineOffset: '2px' }),
  '.visually-hidden': defaultSystem.css({ srOnly: true }),
  '.spin': { animation: 'spin 900ms linear infinite' },
  '@media (prefers-reduced-motion: reduce)': {
    '*, *::before, *::after': {
      animationDuration: '1ms !important',
      animationIterationCount: '1 !important',
      transitionDuration: '1ms !important',
    },
  },
} as const

/** Apply the palette to body so portalled controls inherit the same colors. */
const AppearanceProvider = ({ children }: { children: ReactNode }) => {
  const { mode, accent } = useAppearance()
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const dark = mode === 'dark' || (mode === 'system' && prefersDark)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    root.classList.toggle('light', !dark)
    root.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  return (
    <ChakraProvider value={defaultSystem}>
      <Global styles={[defaults, { body: defaultSystem.css({ colorPalette: accent }) }]} />
      {children}
    </ChakraProvider>
  )
}

export default AppearanceProvider
