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

- Invoke `unit-testing` only when the user explicitly requests tests, coverage, or
  test verification. Do not create or modify test files or coverage
  configuration automatically as part of frontend or backend implementation.
- Invoke `security-review` only when the user explicitly requests a security/privacy
  review or explicitly includes it in the task scope. Do not launch it
  automatically because a change happens to touch authentication, data, or
  deployment.
- Existing tests may be run when the user requests testing or when an explicitly
  requested project command necessarily includes them, but no new tests should
  be authored without that request.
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
