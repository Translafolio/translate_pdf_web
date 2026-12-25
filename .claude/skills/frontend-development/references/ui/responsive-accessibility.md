# Responsive and accessible UI

Prefer the existing design-system responsive props or tokens over scattered
media-query literals. With Chakra-style primitives:

```tsx
<Flex
  direction={{ base: "column", md: "row" }}
  align={{ base: "stretch", md: "center" }}
  gap={{ base: "3", md: "5" }}
  px={{ base: "4", md: "6" }}
>
  <Box flex="1" minW="0">
    {/* primary content */}
  </Box>
  <Flex flexShrink="0" gap="2">
    {/* actions */}
  </Flex>
</Flex>
```

When the project does not use Chakra, translate this to its established tokens
and responsive conventions instead of introducing Chakra.

When using Chakra or a similar system:

- Prefer semantic color tokens and the existing theme.
- Use consistent gaps, radii, borders, and transitions from the design system.
- Use `Skeleton` or an equivalent for list loading states.
- Use visible empty states with a helpful next action.
- Use `role="alert"` or the project's notification primitive for actionable errors.
- Use `data-testid` only for stable behavior-oriented test hooks.
- Give icon-only controls an accessible name.

```tsx
<IconButton
  aria-label="Remove saved server"
  variant="ghost"
  onClick={handleRemove}
>
  <LuX />
</IconButton>
```

Use semantic elements, visible focus states, keyboard-accessible controls, useful
alternative text, and layouts that work at narrow and wide viewports.
