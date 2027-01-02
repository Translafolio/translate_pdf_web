# Universal development skills

This repository provides host-agnostic development skills. Every skill is an
independent package under `skills/<skill-name>/`. Each package contains its
executable `SKILL.md` and conditional `references/`
material. Packages do not depend on files outside their own directory, so each
one can be copied or removed independently.

## Skill discovery

The canonical layout is one package per direct child of `skills/`:

- `skills/frontend-development/` — browser UI and client features
- `skills/code-quality/` — language-agnostic implementation and refactoring guidance

To import a subset, copy only the selected child directories into the host's
skills directory. For Claude Code, copy them into `.claude/skills/`; other
hosts may use their equivalent directory. Removing an unneeded child directory
must not break the remaining skills. Selection and sequencing stay with the
host or the user.

## Shared workflow

1. Inspect the target repository, existing changes, manifests, tests,
   configuration, and local instructions before editing.
2. Select the narrowest applicable skill. Load only the references named by that
   skill for the current task.
3. Preserve the target project's architecture, dependencies, package manager,
   conventions, and unrelated work.
4. State assumptions and the implementation approach before broad changes.
5. Run the quality gates owned by the selected skill and report unavailable or
   failed gates exactly.
6. Report changed files, commands and results, manual verification, blockers,
   and remaining risks.

## On-demand skills

- This repository requires tests: all code under `src/` (see "Coverage") ships with
  Vitest tests to 100% statements, branches, functions and lines. Other
  repositories use `unit-testing` only when the user asks for tests.
- Invoke `security-review` only when the user explicitly requests a security/privacy
  review or explicitly includes it in the task scope. Do not launch it
  automatically because a change happens to touch authentication, data, or
  deployment.
- Implementation skills may hand off to `code-quality-review` when appropriate.
  If the host supports delegation, use only the capabilities authorized by the
  user; if it does not, state the unavailable capability rather than claiming a
  result.

## Project structure discovery

Before implementing or scaffolding, determine which part of the target product
the repository owns. Frontend and backend may be separate repositories; do not
assume both exist locally.

For a new full-stack repository, choose a structure that matches the target
stack, deployment model, and existing conventions. For example:

```text
/
├── backend-or-api/
└── frontend-or-web/
```

The backend and frontend directory names are illustrative, not requirements. Use
numbered service directories only when the target project already uses that
convention or the user explicitly requests it. Preserve an established
structure instead of moving a working project to match this template. If
ownership is ambiguous or the repository is empty, ask before scaffolding.

## Shared safety boundaries

- Inspect unfamiliar files and existing changes before editing or deleting them.
- Never reset, discard, or overwrite unrelated work.
- Treat request values, external responses, paths, files, and credentials as
  untrusted; validate at the appropriate boundary.
- Keep secrets server-side and out of source, browser bundles, logs, and
  responses.
- Keep API contracts, models, error shapes, and documentation synchronized.
- Avoid new dependencies, frameworks, formatters, or architectural layers
  without a concrete requirement.

Read the selected package's `SKILL.md` before using it. The package remains
usable on its own when copied to another host.

## Checks after each change

Run all four after every change, and fix a failure before the next change:

```bash
bun run doctor    # react-doctor: React diagnostics (errors fail, warnings are shown)
bun run lint      # oxlint
bun run coverage  # vitest run --coverage, fails below 100%
bun run build     # tsc -b && vite build
```

`bun run check` runs the four in that order. The same checks run in CI
(`.github/actions/checks`), where the pull request fails when one does.

## Tests and coverage

The thresholds are 100% for statements, branches, functions and lines, over every
file under `src/` (see `vitest.config.ts`). The scripts under `tests/github/` have
their own tests there.

Tests mirror `src/` under `tests/`, one test file per source file:

- `src/pages/tools/hooks/useToolRun.ts` is tested by
  `tests/pages/tools/hooks/useToolRun.test.ts`, and so on for every path.
- A test covers only the file it is named after. It never takes on the
  responsibility of another file: no `kit.test.tsx` that tests every component of a
  folder, and no test that renders the whole app. A file's children are mocked
  (`vi.mock`, with a stub that records its props) or are shared leaf components; the
  API is faked at the boundary (`mockGet`, `spyApi`).
- Files with no logic have no test and are covered by being imported: constants that
  are only strings (`*Copy.ts`, `activityLabels`, `shellLabels`, `app`), type-only
  files (`api.ts`, `api.gen.ts`, `documentStatus.ts`, `jobs.ts`, `session.ts`,
  `models/imageItem.ts`) and CSS. A constants file that holds functions is tested.
- Import source with `@/` (that is `src/`) and helpers with `@support/` (that is
  `tests/support/`).
- `tests/support/` has the shared helpers: `setup.ts` (the shared setup), `renderPage`
  (a page inside a router, query client and tooltip provider), `renderWithRouter`
  (anything else that needs a router), `renderHookInPage` (a hook that reads the
  address), `mockGet` / `Failure` (answer `GET`s by path), `spyApi` /
  `createQueryWrapper` (for hooks), and `factories` (API objects).
- New code ships with its tests in the same commit.
- Never write a coverage-ignore comment or exclude production code to reach the
  number. Remove dead branches instead.

## Git flow

`main` is released code, `develop` is where work meets, and work happens on a branch
cut from `develop` (`feature/*` raises the minor version, anything else the patch).
Open a pull request into `develop`, then `develop` into `main`. Never commit to
`main` or `develop`. Commits are one per feature, with a short message such as
`feat:`, `fix:`, `test:`, `chore:`, and no AI co-author line. See `.github/` for
the workflows and `docs/github-setup.md` for the rulesets.

## Web styling

- Do not create or import `*.css` files, including CSS Modules.
- Keep styles with the owning React component or in a colocated typed style
  module. Use Chakra UI style props and semantic tokens for both color modes.
  For native elements, Radix slots and router links, use the Chakra adapter
  in `src/styles/css.ts`. Keep app-wide defaults in `src/styles/`.
- Check light and dark modes, focus states and narrow layouts when changing UI.
- Switching themes must change colors only. Share the same layout, content,
  typography, spacing, dimensions and responsive breakpoints across modes.
  Verify that switching themes at a fixed viewport causes no layout shift.
- Prefer different background shades and spacing to separate sections. Avoid
  decorative outlines, borders and divider lines. Keep clear keyboard focus,
  validation and drag feedback, and retain boundaries needed for usability.
