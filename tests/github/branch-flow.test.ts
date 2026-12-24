// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { git, TestRepo } from './repo.ts'

let repo: TestRepo
beforeEach(() => {
  repo = new TestRepo()
})
afterEach(() => repo.remove())

const check = (base: string, head: string, headRepo = 'Translafolio/translate_pdf_web', sha?: string) =>
  repo.run('branch-flow.sh', [], {
    BASE_REF: base,
    HEAD_REF: head,
    HEAD_REPO: headRepo,
    REPO: 'Translafolio/translate_pdf_web',
    HEAD_SHA: sha ?? git(repo.work, 'rev-parse', 'HEAD'),
  })

describe('branch-flow.sh', () => {
  it('lets develop into main', () => {
    const result = check('main', 'develop')
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('Branch flow is fine: develop into main.')
  })

  it.each(['feature/x', 'main', '--force'])('refuses %s into main', (head) => {
    const result = check('main', head)
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('Only develop can be merged into main')
  })

  it('refuses a fork branch named develop into main', () => {
    expect(check('main', 'develop', 'someone/translate_pdf_web').status).toBe(1)
  })

  it('lets a branch made from develop into develop', () => {
    git(repo.work, 'checkout', '-q', '-b', 'feature/x')
    repo.commitFile('x.txt', 'x', 'feat: x')
    expect(check('develop', 'feature/x').status).toBe(0)
  })

  it('lets a branch behind a develop that moved on', () => {
    git(repo.work, 'checkout', '-q', '-b', 'feature/x')
    repo.commitFile('x.txt', 'x', 'feat: x')
    git(repo.work, 'checkout', '-q', 'develop')
    repo.commitFile('y.txt', 'y', 'feat: y')
    git(repo.work, 'push', '-q', 'origin', 'develop')
    git(repo.work, 'checkout', '-q', 'feature/x')
    expect(check('develop', 'feature/x').status).toBe(0)
  })

  it('refuses a branch made from main after a release', () => {
    git(repo.work, 'checkout', '-q', 'main')
    repo.commitPackage('1.1.0', 'chore: set stable version 1.1.0')
    git(repo.work, 'push', '-q', 'origin', 'main')
    git(repo.work, 'checkout', '-q', '-b', 'fix/from-main')
    repo.commitFile('z.txt', 'z', 'fix: z')

    const result = check('develop', 'fix/from-main')
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('chore: set stable version 1.1.0')
    expect(result.stdout).toContain('was not made from develop')
  })

  it.each(['release/v1.0.0', 'feature/x'])('refuses a pull request into %s', (base) => {
    const result = check(base, 'develop')
    expect(result.status).toBe(1)
    expect(result.stdout).toContain(`not ${base}`)
  })

  it('treats hostile branch names as text', () => {
    const head = '$(touch pwned); `touch pwned`'
    const result = check('main', head)
    expect(result.status).toBe(1)
    expect(git(repo.work, 'status', '--porcelain')).toBe('')
  })
})
