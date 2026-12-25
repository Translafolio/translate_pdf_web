// @vitest-environment node
import { chmodSync, writeFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { git, TestRepo } from './repo.ts'

let repo: TestRepo
beforeEach(() => {
  repo = new TestRepo()
})
afterEach(() => repo.remove())

/** What beta-release.yml leaves: the tag of the version commit, then a new merge on top. */
const released = (version: string) => {
  git(repo.work, 'tag', `v${version}`)
  git(repo.work, 'push', '-q', 'origin', `v${version}`)
  repo.commitFile(`merge-${version}.txt`, version, 'Merge pull request')
}

const beta = (branch: string) => repo.run('version.sh', ['beta'], { PR_HEAD_REF: branch })

describe('version.sh beta', () => {
  it('raises the minor version for a feature branch', () => {
    const result = beta('feature/search')
    expect(result.status).toBe(0)
    expect(result.outputs).toMatchObject({ changed: 'true', version: '1.1.0-beta.1' })
    expect(repo.version()).toBe('1.1.0-beta.1')
    expect(git(repo.work, 'log', '-1', '--format=%s')).toBe('chore: bump beta version 1.1.0-beta.1')
  })

  it('raises the patch version for any other branch', () => {
    for (const branch of ['fix/typo', 'chore/deps', 'dependabot/bun/develop/zod-4', 'hotfix/x', '']) {
      git(repo.work, 'reset', '-q', '--hard', 'origin/develop')
      expect(beta(branch).outputs.version).toBe('1.0.1-beta.1')
    }
  })

  it('moves only the beta number while the open beta covers the branch', () => {
    repo.commitPackage('1.1.0-beta.1', 'chore: bump beta version 1.1.0-beta.1')
    released('1.1.0-beta.1')
    expect(beta('feature/more').outputs.version).toBe('1.1.0-beta.2')
    released('1.1.0-beta.2')
    expect(beta('fix/small').outputs.version).toBe('1.1.0-beta.3')
  })

  it('leaves the version alone when nothing was released for it yet', () => {
    repo.commitPackage('1.1.0-beta.1', 'chore: bump beta version 1.1.0-beta.1')
    expect(beta('feature/more').outputs).toMatchObject({ changed: 'false', version: '1.1.0-beta.1' })
  })

  it('raises the release again when a feature follows a patch beta', () => {
    repo.commitPackage('1.0.1-beta.2', 'chore: bump beta version')
    expect(beta('feature/big').outputs.version).toBe('1.1.0-beta.1')
  })

  it('keeps a major version set by hand', () => {
    repo.commitPackage('2.0.0-beta.1', 'chore: major')
    expect(beta('feature/x').outputs).toMatchObject({ changed: 'false', version: '2.0.0-beta.1' })
    released('2.0.0-beta.1')
    expect(beta('feature/x').outputs.version).toBe('2.0.0-beta.2')
  })

  it('skips a beta number already released from another commit', () => {
    repo.commitPackage('1.1.0-beta.1', 'chore: beta')
    git(repo.work, 'tag', 'v1.1.0-beta.1', 'main')
    git(repo.work, 'tag', 'v1.1.0-beta.2', 'main')
    git(repo.work, 'push', '-q', 'origin', 'v1.1.0-beta.1', 'v1.1.0-beta.2')
    expect(beta('fix/x').outputs).toMatchObject({ changed: 'true', version: '1.1.0-beta.3' })
  })

  it('reuses a beta number released from this same commit', () => {
    repo.commitPackage('1.1.0-beta.1', 'chore: beta')
    git(repo.work, 'tag', 'v1.1.0-beta.1')
    git(repo.work, 'push', '-q', 'origin', 'v1.1.0-beta.1')
    const result = beta('feature/x')
    expect(result.outputs).toMatchObject({ changed: 'false', version: '1.1.0-beta.1' })
  })
})

describe('version.sh stable', () => {
  const onMain = () => {
    git(repo.work, 'checkout', '-q', 'main')
    git(repo.work, 'merge', '-q', '--ff-only', 'origin/main')
  }

  it('drops the pre-release suffix in a commit', () => {
    repo.commitPackage('1.2.0-beta.4', 'chore: beta')
    const result = repo.run('version.sh', ['stable'])
    expect(result.outputs).toMatchObject({ changed: 'true', version: '1.2.0', tag: 'v1.2.0' })
    expect(repo.version()).toBe('1.2.0')
    expect(git(repo.work, 'log', '-1', '--format=%s')).toBe('chore: set stable version 1.2.0')
    expect(result.outputs.sha).toBe(git(repo.work, 'rev-parse', 'HEAD'))
  })

  it('leaves a stable version as it is', () => {
    onMain()
    const result = repo.run('version.sh', ['stable'])
    expect(result.outputs).toMatchObject({ changed: 'false', version: '1.0.0' })
  })

  it('stops when the tag points to another commit', () => {
    onMain()
    git(repo.work, 'tag', 'v1.0.0', 'HEAD~0')
    repo.commitFile('a.txt', 'a', 'feat: a')
    git(repo.work, 'push', '-q', 'origin', 'v1.0.0')
    const result = repo.run('version.sh', ['stable'])
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('already points to')
  })

  it('accepts a tag on this same commit, from an earlier attempt', () => {
    onMain()
    git(repo.work, 'tag', 'v1.0.0')
    git(repo.work, 'push', '-q', 'origin', 'v1.0.0')
    expect(repo.run('version.sh', ['stable']).status).toBe(0)
  })

  it('does not mistake a beta tag for the stable tag', () => {
    repo.commitPackage('1.2.0-beta.1', 'chore: beta')
    git(repo.work, 'tag', 'v1.2.0-beta.1', 'main')
    git(repo.work, 'push', '-q', 'origin', 'v1.2.0-beta.1')
    expect(repo.run('version.sh', ['stable']).status).toBe(0)
  })
})

describe('version.sh differs-from-main', () => {
  it('fails when the version matches main', () => {
    const result = repo.run('version.sh', ['differs-from-main'])
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('matches main')
  })

  it('passes when the version changed', () => {
    repo.commitPackage('1.0.1-beta.1', 'chore: beta')
    expect(repo.run('version.sh', ['differs-from-main']).status).toBe(0)
  })
})

describe('version.sh release-branch', () => {
  const stableCommit = () => {
    repo.commitPackage('1.1.0', 'chore: set stable version 1.1.0')
  }

  it('keeps the released commit on release/vX.Y.Z', () => {
    stableCommit()
    expect(repo.run('version.sh', ['release-branch']).status).toBe(0)
    expect(git(repo.work, '--git-dir', repo.origin, 'rev-parse', 'release/v1.1.0')).toBe(
      git(repo.work, 'rev-parse', 'HEAD'),
    )
  })

  it('is a no-op on a re-run', () => {
    stableCommit()
    repo.run('version.sh', ['release-branch'])
    const again = repo.run('version.sh', ['release-branch'])
    expect(again.status).toBe(0)
    expect(again.stdout).toContain('already points to')
  })

  it('never moves a branch that points elsewhere', () => {
    stableCommit()
    repo.run('version.sh', ['release-branch'])
    repo.commitFile('b.txt', 'b', 'feat: b')
    const result = repo.run('version.sh', ['release-branch'])
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('::error::release/v1.1.0 already points to')
  })
})

describe('version.sh sync-develop', () => {
  /** A release on main, made the way release.yml makes it. */
  const release = (version: string) => {
    git(repo.work, 'checkout', '-q', 'main')
    repo.commitPackage(version, `chore: set stable version ${version}`)
    git(repo.work, 'push', '-q', 'origin', 'main')
    git(repo.work, 'checkout', '-q', 'develop')
  }
  const syncFrom = () => {
    git(repo.work, 'checkout', '-q', 'main')
    return repo.run('version.sh', ['sync-develop'])
  }

  it('does nothing when develop already has main', () => {
    const result = syncFrom()
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('develop already has main')
  })

  it('merges main into develop, and main wins the version', () => {
    git(repo.work, 'checkout', '-q', 'develop')
    repo.commitPackage('1.1.0-beta.2', 'chore: beta')
    git(repo.work, 'push', '-q', 'origin', 'develop')
    release('1.1.0')
    expect(syncFrom().status).toBe(0)
    expect(repo.remoteVersion('develop')).toBe('1.1.0')
  })

  it('keeps the version of develop when it moved on to a newer release', () => {
    git(repo.work, 'checkout', '-q', 'develop')
    repo.commitPackage('1.2.0-beta.1', 'chore: beta')
    git(repo.work, 'push', '-q', 'origin', 'develop')
    release('1.1.0')
    expect(syncFrom().status).toBe(0)
    expect(repo.remoteVersion('develop')).toBe('1.2.0-beta.1')
  })

  it('merges cleanly when only develop changed the version', () => {
    release('1.0.1')
    git(repo.work, 'checkout', '-q', 'develop')
    repo.commitFile('feature.txt', 'x', 'feat: x')
    git(repo.work, 'push', '-q', 'origin', 'develop')
    expect(syncFrom().status).toBe(0)
    expect(repo.remoteVersion('develop')).toBe('1.0.1')
  })

  it('leaves develop alone when anything but package.json conflicts', () => {
    git(repo.work, 'checkout', '-q', 'main')
    repo.commitFile('shared.txt', 'main', 'fix: main')
    git(repo.work, 'push', '-q', 'origin', 'main')
    git(repo.work, 'checkout', '-q', 'develop')
    repo.commitFile('shared.txt', 'develop', 'fix: develop')
    git(repo.work, 'push', '-q', 'origin', 'develop')
    const before = git(repo.work, '--git-dir', repo.origin, 'rev-parse', 'develop')

    const result = syncFrom()
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('conflicts in shared.txt')
    expect(git(repo.work, '--git-dir', repo.origin, 'rev-parse', 'develop')).toBe(before)
    expect(git(repo.work, 'status', '--porcelain')).toBe('')
  })

  it('starts again when develop moves during the merge, and gives up after three tries', () => {
    release('1.0.1')
    git(repo.work, 'checkout', '-q', 'main')
    // A pre-receive hook that refuses every push to develop: the push always loses.
    const hook = `${repo.origin}/hooks/pre-receive`
    writeHook(hook)
    const result = repo.run('version.sh', ['sync-develop'])
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('attempt 3 of 3')
    expect(result.stdout).toContain('Could not push main into develop')
  })
})

describe('version.sh push and arguments', () => {
  it('pushes HEAD to the given ref', () => {
    repo.commitFile('c.txt', 'c', 'feat: c')
    expect(repo.run('version.sh', ['push', 'HEAD:refs/heads/develop']).status).toBe(0)
    expect(git(repo.work, '--git-dir', repo.origin, 'rev-parse', 'develop')).toBe(git(repo.work, 'rev-parse', 'HEAD'))
  })

  it('needs a ref', () => {
    const result = repo.run('version.sh', ['push', ''])
    expect(result.status).toBe(2)
    expect(result.stderr).toContain('Usage')
  })

  it('refuses an unknown command', () => {
    const result = repo.run('version.sh', ['nope'])
    expect(result.status).toBe(2)
    expect(result.stderr).toContain('Unknown command')
  })

  it('gives the token to git through the environment, never to disk', () => {
    repo.commitFile('d.txt', 'd', 'feat: d')
    const result = repo.run('version.sh', ['push', 'HEAD:refs/heads/develop'], { GIT_TOKEN: 'secret-token' })
    expect(result.status).toBe(0)
    expect(git(repo.work, 'config', '--local', '--list')).not.toContain('secret-token')
  })
})

function writeHook(path: string) {
  writeFileSync(
    path,
    '#!/bin/sh\nwhile read old new ref; do [ "$ref" = refs/heads/develop ] && { echo "rejected" >&2; exit 1; }; done\nexit 0\n',
  )
  chmodSync(path, 0o755)
}
