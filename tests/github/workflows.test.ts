// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = resolve(import.meta.dirname, '../..')
const GITHUB = join(ROOT, '.github')

const filesUnder = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesUnder(join(directory, entry.name)) : [join(directory, entry.name)],
  )

const read = (path: string) => readFileSync(path, 'utf8')
const workflow = (name: string) => read(join(GITHUB, 'workflows', `${name}.yml`))
const yamlFiles = filesUnder(GITHUB).filter((path) => /\.ya?ml$/.test(path) && !path.endsWith('dependabot.yml'))

describe('workflows', () => {
  it('have the three workflows of the release flow, and no others', () => {
    expect(readdirSync(join(GITHUB, 'workflows')).sort()).toEqual(['beta-release.yml', 'pull-request.yml', 'release.yml'])
  })

  it.each(yamlFiles.map((path) => [relative(ROOT, path), path]))('%s pins every action by full commit SHA', (_name, path) => {
    const uses = [...read(path).matchAll(/^\s*(?:- )?uses:\s*(\S+)(.*)$/gm)].filter(([, action]) => !action.startsWith('./'))
    for (const [, action, rest] of uses) {
      expect(action, action).toMatch(/@[0-9a-f]{40}$/)
      expect(rest, action).toMatch(/# v\d/)
    }
  })

  it.each(['pull-request', 'beta-release', 'release'])('%s cannot be started by hand', (name) => {
    expect(workflow(name)).not.toMatch(/workflow_dispatch/)
  })

  it('pull requests only read, and never log in to the registry', () => {
    const text = workflow('pull-request')
    expect(text).toMatch(/permissions:\n {2}contents: read\n/)
    expect(text).not.toMatch(/packages: write|contents: write/)
    expect(text).not.toContain('token: ${{ github.token }}')
  })

  it('pull requests name the jobs the rulesets require', () => {
    const text = workflow('pull-request')
    expect(text).toMatch(/^ {2}branch-flow:$/m)
    expect(text).toMatch(/^ {2}build:$/m)
  })

  it('pull requests check the version against main only for main', () => {
    expect(workflow('pull-request')).toMatch(/github\.base_ref == 'main'[\s\S]*version\.sh differs-from-main/)
  })

  it.each(['beta-release', 'release'])('%s publishes only after a merge', (name) => {
    expect(workflow(name)).toContain('github.event.pull_request.merged == true')
  })

  it('the beta release ignores pull requests from forks', () => {
    expect(workflow('beta-release')).toContain('github.event.pull_request.head.repo.full_name == github.repository')
  })

  it.each(['beta-release', 'release'])('%s never keeps credentials in .git/config', (name) => {
    expect(workflow(name)).toContain('persist-credentials: false')
  })

  it.each(['beta-release', 'release'])('%s builds before it pushes anything, and the commit before the image', (name) => {
    const text = workflow(name)
    const at = (needle: string) => text.indexOf(needle)
    expect(at('./.github/actions/checks')).toBeGreaterThan(-1)
    expect(at('id: image')).toBeLessThan(at('version.sh push'))
    expect(at('version.sh push')).toBeLessThan(at('./.github/actions/image-publish'))
    expect(at('./.github/actions/image-publish')).toBeLessThan(at('softprops/action-gh-release'))
  })

  it.each(['beta-release', 'release'])('%s hands the push token only to steps that fetch or push', (name) => {
    const text = workflow(name)
    for (const step of text.split(/\n {6}- name: /).slice(1)) {
      const hasToken = step.includes('secrets.VERSION_BUMP_TOKEN')
      const usesGit = /version\.sh (stable|beta|push|release-branch|sync-develop)/.test(step)
      expect(hasToken, step.split('\n')[0]).toBe(usesGit)
    }
  })

  it('the checks use the commands of AGENTS.md', () => {
    const text = read(join(GITHUB, 'actions/checks/action.yml'))
    for (const command of ['bun install --frozen-lockfile', 'bun run doctor', 'bun run lint', 'bun run coverage', 'bun run build']) {
      expect(text).toContain(command)
    }
  })

  it('the image is published under the repository, in lower case', () => {
    expect(read(join(GITHUB, 'scripts/image.sh'))).toContain('${repository,,}')
  })
})
