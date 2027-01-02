import { Box, Flex, Stack, Text } from '@chakra-ui/react'
import { Monitor, Moon, Palette, Sun } from 'lucide-react'
import IconButton from '../shared/components/ui/IconButton'
import Popover from '../shared/components/ui/Popover'
import { accents, modes, useAppearance } from './appearance'

const modeIcons = { system: Monitor, light: Sun, dark: Moon }
const title = 'Appearance'
const selected = { bg: 'colorPalette.subtle', color: 'colorPalette.fg' }

const AppearanceMenu = () => {
  const { mode, accent, setMode, setAccent } = useAppearance()
  return (
    <Popover label={title} align="end" trigger={<IconButton label={title} icon={<Palette />} variant="ghost" />}>
      <Stack gap="4" p="1" width="min(264px, calc(100vw - 64px))">
        <Text fontWeight="semibold">{title}</Text>
        <Flex gap="1" role="group" aria-label="Color mode">
          {modes.map((option) => {
            const Icon = modeIcons[option]
            return (
              <Flex
                as="button"
                key={option}
                flex="1"
                direction="column"
                align="center"
                gap="2"
                py="3"
                _hover={{ bg: 'bg.muted' }}
                rounded="md"
                textTransform="capitalize"
                fontSize="xs"
                aria-pressed={mode === option}
                _pressed={selected}
                onClick={() => setMode(option)}
              >
                <Icon size={18} aria-hidden="true" />
                {option}
              </Flex>
            )
          })}
        </Flex>
        <Box>
          <Text mb="2" color="fg.muted" fontSize="xs">
            Accent color
          </Text>
          <Flex gap="1" role="group" aria-label="Accent color">
            {accents.map((option) => (
              <Flex
                as="button"
                key={option}
                direction="column"
                gap="1"
                align="center"
                flex="1"
                py="2"
                aria-pressed={accent === option}
                onClick={() => setAccent(option)}
                rounded="md"
                textTransform="capitalize"
                fontSize="xs"
                _hover={{ bg: 'bg.muted' }}
                _pressed={selected}
              >
                <Box bg={option + '.600'} boxSize="5" rounded="full" />
                {option}
              </Flex>
            ))}
          </Flex>
        </Box>
      </Stack>
    </Popover>
  )
}

export default AppearanceMenu
