# Frontend reference examples

These examples capture portable frontend conventions for typed component
systems: feature-local components, route-aware state, query/cache integration,
validated forms, domain hooks, focused storage helpers, and explicit model
boundaries. Translate them to the target project's framework and libraries.
Component prop contracts stay beside their components; shared API/domain models
and page-only models belong in the target project's established locations.

They are reference patterns, not mandatory dependencies. Always inspect the
target project first and translate the examples into its existing idioms.

## Folder ownership

Keep feature concerns in their own directories. For a page such as `purchases`,
use the target project's equivalent of:

```text
src/pages/purchases/
├── components/
├── hooks/
├── models/
├── utils/
└── PurchasesPage.tsx
```

- Put hooks used only by that page or feature in `src/pages/<page>/hooks/`.
- Put utilities used only by that page or feature in `src/pages/<page>/utils/`.
- Put hooks reused across pages/features in `src/shared/hooks/`.
- Put utilities reused across pages/features in `src/shared/utils/`.
- Do not create new root-level `src/hooks/` or `src/utils/` directories unless
  the target project already treats them as authoritative.
- Promote a local hook or utility to `shared/` only when reuse is real and its
  API is independent of one page's route, models, or UI state.

See [`architecture/folder-organization.md`](architecture/folder-organization.md)
for the complete decision rule and examples.

## Topic map

### Components

- [`components/page.md`](components/page.md) — page composition and explicit UI states
- [`components/shared.md`](components/shared.md) — reusable application components
- [`components/feature.md`](components/feature.md) — feature-local components

### Hooks and data

- [`hooks/api.md`](hooks/api.md) — domain/API hooks and endpoint boundaries
- [`hooks/query.md`](hooks/query.md) — query/cache integration
- [`hooks/ui.md`](hooks/ui.md) — focused UI behavior hooks

### Architecture

- [`architecture/folder-organization.md`](architecture/folder-organization.md) — page-local versus shared hooks and utilities

### Models

- [`models/shared-api.md`](models/shared-api.md) — shared API and domain interfaces
- [`models/page-local.md`](models/page-local.md) — page-specific request and view models

### Forms and state

- [`forms/react-hook-form-zod.md`](forms/react-hook-form-zod.md) — validated async forms
- [`state/zustand.md`](state/zustand.md) — cross-route client state
- [`state/persistence.md`](state/persistence.md) — local/session storage helpers

### Routing and UI

- [`routing/typed-routes.md`](routing/typed-routes.md) — typed route params and links
- [`ui/responsive-accessibility.md`](ui/responsive-accessibility.md) — responsive and accessible UI
- [`ui/constants-and-composition.md`](ui/constants-and-composition.md) — static literals and declarative JSX

### Verification

- [`verification/quality-gates.md`](verification/quality-gates.md) — tests, builds, and manual review
