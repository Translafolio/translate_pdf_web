# Frontend verification

Testing and coverage are on demand. Do not create or modify test files, invoke
the `unit-testing` skill, or run coverage solely because a frontend
implementation changed.
Run those checks only when the user explicitly requests testing. Ordinary
frontend work still runs the project's configured lint, type, build, and manual
visual/accessibility checks.

Before finishing a frontend change:

1. Inspect the final diff for unrelated changes and accidental abstractions.
2. Discover the package manager and run the project's existing scripts.
3. Run linting, type checks, and the production build when configured. Run tests
   only when the user explicitly requested testing.
4. Check responsive behavior and keyboard/focus behavior for changed UI.
5. Verify loading, empty, error, and success states.
6. Check that mutations preserve or invalidate the correct server state.
7. For React projects, run React Doctor:
   `bunx react-doctor@latest -y --verbose --no-score`. Mark it `Not applicable`
   for non-React projects or environments where the tool is unavailable.
8. If a visual behavior cannot be automated, record the manual verification done.

Do not install dependencies just to satisfy a generic checklist. If a quality gate
cannot run, report the exact command and the blocker.

For behavior-sensitive components, prefer tests that assert user-visible behavior:

```tsx
it("shows a recovery action when orders fail to load", async () => {
  render(<OrdersPage />);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Unable to load orders",
  );
  expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
});
```

Use the target project's existing test runner and conventions. Do not add a new
test framework only to make this example possible.
