// @vitest-environment node
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { TestRepo } from './repo.ts'

const SHA = 'a'.repeat(40)
const IMAGE = 'ghcr.io/translafolio/translate_pdf_web'

let repo: TestRepo
beforeEach(() => {
  repo = new TestRepo()
  // A fake docker: `buildx imagetools inspect` answers as FAKE_INSPECT says, the other
  // commands are written to a log, so nothing here can touch a registry.
  const log = join(repo.root, 'docker.log')
  writeFileSync(
    join(repo.bin, 'docker'),
    `#!/usr/bin/env bash
if [[ "$1 $2 $3" == "buildx imagetools inspect" ]]; then
  echo "$4" >> "${log}.inspect"
  echo "$FAKE_INSPECT_OUTPUT"
  exit "\${FAKE_INSPECT_STATUS:-0}"
fi
echo "$*" >> "${log}"
`,
  )
  chmodSync(join(repo.bin, 'docker'), 0o755)
})
afterEach(() => repo.remove())

const dockerLog = () => {
  const path = join(repo.root, 'docker.log')
  return existsSync(path) ? readFileSync(path, 'utf8').trim().split('\n') : []
}

const image = (command: string, env: Record<string, string>) =>
  repo.run('image.sh', [command], {
    REPOSITORY: 'Translafolio/translate_pdf_web',
    SHA,
    PATH: `${repo.bin}:${process.env.PATH}`,
    ...env,
  })

const plan = (env: Record<string, string>) => image('plan', env)

const revision = (sha: string) => `{"config": {"Labels": {"org.opencontainers.image.revision": "${sha}"}}}`

describe('image.sh plan', () => {
  it('builds a pull request without looking at the registry', () => {
    const result = plan({ CHANNEL: 'pr' })
    expect(result.status).toBe(0)
    expect(result.outputs).toMatchObject({ mode: 'build', tags: `${IMAGE}:sha-aaaaaaa`, image: IMAGE })
    expect(result.outputs.labels).toContain('org.opencontainers.image.revision=' + SHA)
    expect(result.outputs.labels).not.toContain('image.version')
    expect(existsSync(join(repo.root, 'docker.log.inspect'))).toBe(false)
  })

  it('tags a beta with its version, develop and the commit', () => {
    const result = plan({ CHANNEL: 'beta', VERSION: '1.2.0-beta.3', FAKE_INSPECT_STATUS: '1', FAKE_INSPECT_OUTPUT: 'manifest unknown' })
    expect(result.outputs.mode).toBe('publish')
    expect(result.outputs.tags.split('\n')).toEqual([`${IMAGE}:1.2.0-beta.3`, `${IMAGE}:develop`, `${IMAGE}:sha-aaaaaaa`])
    expect(result.outputs['version-tag']).toBe(`${IMAGE}:1.2.0-beta.3`)
    expect(result.outputs.labels).toContain('org.opencontainers.image.version=1.2.0-beta.3')
  })

  it('tags a stable release with its version, latest and the commit', () => {
    const result = plan({ CHANNEL: 'stable', VERSION: '1.2.0', FAKE_INSPECT_STATUS: '1', FAKE_INSPECT_OUTPUT: 'not found' })
    expect(result.outputs.tags.split('\n')).toEqual([`${IMAGE}:1.2.0`, `${IMAGE}:latest`, `${IMAGE}:sha-aaaaaaa`])
  })

  it('reuses an image already published for this commit', () => {
    const result = plan({ CHANNEL: 'stable', VERSION: '1.2.0', FAKE_INSPECT_OUTPUT: revision(SHA) })
    expect(result.outputs.mode).toBe('reuse')
  })

  it('stops when the version belongs to another commit', () => {
    const result = plan({ CHANNEL: 'stable', VERSION: '1.2.0', FAKE_INSPECT_OUTPUT: revision('b'.repeat(40)) })
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('already in the registry for another commit')
  })

  it('treats a package that is not ours or does not exist as absent', () => {
    const result = plan({ CHANNEL: 'stable', VERSION: '1.2.0', FAKE_INSPECT_STATUS: '1', FAKE_INSPECT_OUTPUT: 'denied: 403 Forbidden' })
    expect(result.outputs.mode).toBe('publish')
  })

  it('treats an image without a revision label as another commit', () => {
    const result = plan({ CHANNEL: 'stable', VERSION: '1.2.0', FAKE_INSPECT_OUTPUT: '{"config": {}}' })
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('no revision label')
  })

  it('stops on any other registry failure', () => {
    const result = plan({ CHANNEL: 'stable', VERSION: '1.2.0', FAKE_INSPECT_STATUS: '1', FAKE_INSPECT_OUTPUT: 'dial tcp: i/o timeout' })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('Could not look up')
  })

  it('lowercases the repository and uses a registry of the test', () => {
    const result = plan({ CHANNEL: 'pr', REGISTRY: 'localhost:5000', REPOSITORY: 'Some-Org/Repo_Name' })
    expect(result.outputs.image).toBe('localhost:5000/some-org/repo_name')
  })

  it.each([
    ['a beta without a pre-release version', { CHANNEL: 'beta', VERSION: '1.2.0' }],
    ['a beta with a stable-looking tag', { CHANNEL: 'beta', VERSION: '1.2.0-rc.1' }],
    ['a stable release with a suffix', { CHANNEL: 'stable', VERSION: '1.2.0-beta.1' }],
    ['an unknown channel', { CHANNEL: 'nightly' }],
    ['a short commit', { CHANNEL: 'pr', SHA: 'abc123' }],
    ['a repository without an owner', { CHANNEL: 'pr', REPOSITORY: 'translate_pdf_web' }],
    ['a registry that is not a host', { CHANNEL: 'pr', REGISTRY: 'evil.example/x y' }],
  ])('refuses %s', (_name, env) => {
    const result = plan(env)
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('::error::')
  })
})

describe('image.sh publish', () => {
  const base = { CHANNEL: 'stable', VERSION: '1.2.0' }

  it('pushes every tag of a new image', () => {
    const result = image('publish', { ...base, MODE: 'publish' })
    expect(result.status).toBe(0)
    expect(dockerLog()).toEqual([`push ${IMAGE}:1.2.0`, `push ${IMAGE}:latest`, `push ${IMAGE}:sha-aaaaaaa`])
  })

  it('moves the other tags of an image already in the registry', () => {
    const result = image('publish', { ...base, MODE: 'reuse' })
    expect(result.status).toBe(0)
    expect(dockerLog()).toEqual([
      `buildx imagetools create --tag ${IMAGE}:latest --tag ${IMAGE}:sha-aaaaaaa ${IMAGE}:1.2.0`,
    ])
  })

  it('refuses another mode', () => {
    const result = image('publish', { ...base, MODE: 'build' })
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('MODE must be publish or reuse')
  })

  it('refuses an unknown command', () => {
    const result = image('nope', base)
    expect(result.status).toBe(2)
    expect(result.stderr).toContain('Unknown command')
  })
})
