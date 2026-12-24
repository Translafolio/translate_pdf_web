# GitHub setup

This repository follows the release flow of `translate_pdf_api` and `translate_pdf`:
work branch > `develop` > `main`, a beta image on every merge into `develop`, a stable
image and GitHub release on every merge into `main`.

## Branches

- `main`: released code. `develop`: where work meets. Work happens on a branch cut
  from `develop`, named by its type: `feature/`, `feat/`, `fix/`, `bugfix/`,
  `hotfix/`, `chore/`. `feature/` and `feat/` raise the minor version, the rest the patch.
- After a stable release, `release/vX.Y.Z` keeps the released commit and `main` is
  merged back into `develop`.

## Rulesets

The rulesets are saved in `.github/rulesets/`, as they are in `translate_pdf`, and applied
to this repository, which is public. To apply them again after a change, replace the
ruleset of the same name (`gh api repos/Translafolio/translate_pdf_web/rulesets` lists
their ids):

```bash
for file in .github/rulesets/*.json; do
  gh api --method POST repos/Translafolio/translate_pdf_web/rulesets --input "$file"
done
```

| File | Rule |
| --- | --- |
| `main.json` | Default branch: pull request with 1 approval and resolved threads, merge commits only, checks `branch-flow` and `build` up to date, no deletion, no force push. Organization admins bypass. |
| `develop.json` | Same, with merge, squash and rebase allowed. |
| `no-deletion-or-force-push.json` | `main` and `develop`: no deletion, no force push, no bypass. |
| `release-branches.json` | `release/**`: no creation, update, deletion or force push by anyone but organization admins. |
| `conventional-branch-types.json` | Only the branch types above can be created. |

The two references differ: `translate_pdf` requires the checks `branch-flow` and
`build` (integration 15368, GitHub Actions) and merge commits only into `main`;
`translate_pdf_api` lists no required checks and allows all three merge methods. The
stricter `translate_pdf` form is used here. Repository settings are the same in all
three: workflow permissions default to read, and Actions cannot approve pull requests.

## Actions policy

The files in `.github/actions-policy/` are what the repository's Actions settings are set
to. Only actions that GitHub owns and the five third-party actions the workflows use may
run, and every action must be pinned by commit SHA, as the workflows already do. Local
actions (`./.github/actions/*`) are always allowed. The token of a workflow is read-only
by default, and Actions cannot approve pull requests.

```bash
repo=Translafolio/translate_pdf_web
gh api --method PUT repos/$repo/actions/permissions --input .github/actions-policy/permissions.json
gh api --method PUT repos/$repo/actions/permissions/selected-actions --input .github/actions-policy/selected-actions.json
gh api --method PUT repos/$repo/actions/permissions/workflow --input .github/actions-policy/workflow-permissions.json
```

A new third-party action needs its pattern in `selected-actions.json` and in the settings
before a workflow can use it. Dependabot raises version bumps of the pinned actions.

## Workflows

| Workflow | Runs on | What it does |
| --- | --- | --- |
| `pull-request.yml` | pull request into `develop` or `main` | Job `branch-flow` checks the flow; job `build` runs the checks, checks the version against `main` (only into `main`), and builds the image without pushing it. Read-only token, no registry login. |
| `beta-release.yml` | merged pull request into `develop` (same repository) | Checks, beta version (`X.Y.Z-beta.N`) commit, image build, push of the commit, push of the image tags, GitHub pre-release. |
| `release.yml` | merged pull request into `main` | Stable version commit, checks, image build, push of the commit, push of the image tags, GitHub release, `release/vX.Y.Z` branch, merge of `main` into `develop`. |

There is no `workflow_dispatch`: a release that failed halfway is fixed with "Re-run
failed jobs". Every action is pinned by commit SHA; Dependabot raises them against `develop`.

The checks (`.github/actions/checks`) are the commands of `AGENTS.md`: secret scan,
`bun install --frozen-lockfile`, `bun run doctor`, `bun run lint`, `bun run coverage`
(Vitest, fails below 100%) and `bun run build` (`tsc -b` and Vite). The scripts in
`.github/scripts/` are tested in `tests/github/`.

## Image

`ghcr.io/translafolio/translate_pdf_web` (lower case). Tags: `develop` gets
`<version>` (such as `0.1.0-beta.1`), `develop` and `sha-<7>`; `main` gets `<version>`,
`latest` and `sha-<7>`. A re-run reuses an image already published for the same commit
and stops when the version belongs to another commit.

Before the first release:

1. Add the repository secret `VERSION_BUMP_TOKEN`: a personal access token of someone
   who can bypass the rulesets. Without it the workflows use `github.token`, which
   cannot push to protected branches or `release/**`, so a release stops at its first push.
2. After the first publish, GHCR creates the package private. Set its visibility, link
   it to the repository, and give the repository write access under the package's
   Actions access.

## Validating with `act`

Run on 2026-12-23 with act 0.2.99 and Rancher Desktop, on a throwaway copy of the
repository under `$HOME` (the Docker VM shares `$HOME`, not `/tmp`):

- `pull-request.yml`, base `develop`: `branch-flow` and `build` pass (secret scan,
  install, React Doctor, lint, tests with 100% coverage, build, Docker build).
- `pull-request.yml`, base `main`: `branch-flow` passes; `build` stops at "Check
  package.json version differs from main", which is the intended result while
  `develop` and `main` have the same version.
- `release.yml`: runs through the checks, the stable version step (nothing to change at `0.0.0`) and the image build, then stops at the registry because no token was given.
- `beta-release.yml`: runs through the checks, the version commit (`0.1.0-beta.1`),
  the image build and the push of the commit to a local origin, then stops at the
  registry because no token was given.

Limitations, and how each was handled:

- `actions/checkout` cannot clone a private repository from act, so it is replaced with
  an empty action (`--local-repository`). The copy's `origin` is a bare repository kept
  inside the copy's `.git`, with `url.<path>.insteadOf` and a `safe.directory` config,
  so `git fetch origin main` works. The `ref:` input of the release checkouts is not
  exercised: act copies the workspace only for a checkout step without it, so it was
  removed in the copy.
- `--bind` cannot be used: symlinks that bun writes into a bind-mounted `node_modules`
  are unreadable from the container, so `.bin` commands are not found.
- `--env GITHUB_REPOSITORY=Translafolio/translate_pdf_web` is needed, because act
  reads the repository from the rewritten remote.
- Publishing, `VERSION_BUMP_TOKEN`, the GitHub release, `release-branch`,
  `sync-develop`, the GHCR visibility and the rulesets need GitHub itself. `release.yml`
  was not run under act; its scripts are covered by `tests/github/` on throwaway git
  repositories and a fake `docker`. No real token was given to act.
- `actionlint` (`docker run --rm -v "$PWD:/repo" -w /repo rhysd/actionlint`) reports nothing.
