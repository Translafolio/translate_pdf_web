# Skill packages

Every direct child of this directory is a standalone skill package:

| Package | Scope |
| --- | --- |
| `frontend-development` | Browser UI, routes, components, forms, and client state |
| `code-quality` | Language-agnostic guidance during implementation and refactoring |

Each package contains its own `SKILL.md` and may contain a `references/`
directory. Copy only the packages you want. For Claude Code, copy selected
packages into `.claude/skills/`; other hosts can use their equivalent skills
directory. Removing a package does not remove a dependency required by another
package.
