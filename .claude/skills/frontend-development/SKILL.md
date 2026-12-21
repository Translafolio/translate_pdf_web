---
name: frontend-development
description: Build or substantially change browser frontends while preserving the project's existing stack, architecture, accessibility, and quality gates.
---

# Frontend development

Use this skill for browser UI, routes, components, forms, client state, and
frontend data flows. Do not activate it for backend-only, CI/CD-only, security
review, or read-only maintainability work.

## Workflow

1. Inspect the target repository, local instructions, framework, router, styling
   system, design tokens, data-fetching library, package manager, tests, and
   build scripts. Preserve established conventions.
2. Read only the relevant references listed below. They are patterns, not a
   dependency mandate; translate them to the target stack.
3. Keep pages as composition boundaries. Separate feature-local UI, shared UI,
   API/domain hooks, forms, client state, and persistence according to scope.
4. Use the project's existing primitives and tokens. Avoid new dependencies,
   generic abstractions, duplicate literals, and silent mock fallbacks.
5. Represent loading, empty, error, and success states. Keep error recovery,
   keyboard/focus behavior, responsive layout, semantics, and accessible names.
6. Inspect the final diff for unrelated changes and run the project's configured
   lint, type, and production-build gates. Do not create or modify tests or
   coverage configuration unless the user explicitly requests testing.

Before implementing a screen, identify the primary user task, visual hierarchy,
narrow and wide layout behavior, loading/empty/error/partial/cached/offline and
success states, interaction feedback, and accessibility behavior. Avoid generic
decoration, arbitrary gradients, excessive cards, meaningless icons, and layouts
that only work at one viewport width.

## Required behavior

- Use typed models at API/domain boundaries and keep page-local models local.
- Do not introduce a second styling system, router, state library, or data-fetching
  library for one feature. Do not replace the design system without a concrete
  requirement.
- Keep endpoint construction, auth headers, response normalization, and domain
  operations in hooks or utilities rather than repeated presentational components.
- Keep feature directories explicit: components in `components/`, page-specific
  hooks in `hooks/`, page-specific utilities in `utils/`, and page-local models
  in `models/`. Do not leave these files beside the page component merely to
  shorten paths.
- Put hooks reused across pages/features in `shared/hooks/` and utilities reused
  across pages/features in `shared/utils/`. Do not create new root-level
  `hooks/` or `utils/` directories unless the target project already makes that
  convention authoritative.
- Keep component `*Props` beside the component, but keep API responses, DTOs,
  domain entities, shared shapes, and substantial view models in the established
  models/contracts locations. Model files must remain framework-independent.
- Prefer generated API types when authoritative, promote a page-local model only
  when genuinely shared, and use route/search parameters for shareable state.
- Keep local-storage access behind a focused helper and hoist static user-facing
  literals and aria labels into constants or the project's i18n resources.
- Prefer the existing query/cache library for server state; do not put all state
  in a global store.
- Keep forms schema-validated and async states explicit.
- Preserve input while async work is pending, show field-specific and actionable
  request errors, confirm destructive actions when appropriate, and use real
  buttons/links with accessible names for icon-only controls.
- Keep effects for synchronization or external subscriptions, not ordinary
  derivation or event handling.
- Keep JSX declarative: extract repeated or stateful logic instead of nesting
  large conditionals or hiding failures in `console.error`; do not define nested
  components or JSX-returning anonymous functions inside render bodies.
- Prefer guard clauses and named values, keep nested `if` depth at two or fewer
  unless domain constraints justify it, and never use nested ternaries.
- Do not expose server credentials, private keys, or authorization decisions in
  browser code.
- Review generated or AI-assisted code critically for types, behavior,
  accessibility, security, error handling, and project conventions. Remove code
  that does not serve the feature and avoid noisy attribution comments.

## Verification and handoff

For React browser projects, run `bunx react-doctor@latest -y --verbose --no-score`
when the project supports it. Treat a failure in a supported React project as
an explicit blocker. For non-React projects or environments where the tool is
not applicable, mark this check `Not applicable` and continue with the project's
own frontend gates. Verify changed visual behavior manually when it cannot be
automated.

After implementation, obtain the code-quality result when that review is in
scope. Do not invoke the `unit-testing` skill or create tests automatically; do so only
when the user explicitly requests testing. If delegation is unavailable, state
the unavailable capability rather than claiming a missing result.

## Reference routing

| Current task | Read |
| --- | --- |
| Page, feature, or shared component | `references/components/page.md`, `feature.md`, or `shared.md` |
| Feature/page folder ownership, hooks, or utilities | `references/architecture/folder-organization.md` |
| API, query, UI hook, or models | `references/hooks/api.md`, `query.md`, `ui.md`, or `models/*` |
| Forms or client persistence/state | `references/forms/react-hook-form-zod.md` or `references/state/*` |
| Typed routes | `references/routing/typed-routes.md` |
| Responsive/accessibility or JSX composition | `references/ui/responsive-accessibility.md` or `constants-and-composition.md` |
| Build, tests, React Doctor, or final checks | `references/verification/quality-gates.md` |

## Completion report

Report what changed and why, important files, commands and results, manual
visual/accessibility verification, handoff results, and remaining risks.
