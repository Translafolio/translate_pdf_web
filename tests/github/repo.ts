import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

export const SCRIPTS = resolve(import.meta.dirname, '../../.github/scripts')

const GIT_ENV = {
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_SYSTEM: '/dev/null',
}

/** A clean environment, so nothing of the machine or of a real workflow leaks in. */
export const cleanEnv = (extra: Record<string, string> = {}): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: tmpdir(),
  ...GIT_ENV,
  ...extra,
})

export const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', args, { cwd, env: cleanEnv(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

export type ScriptResult = { status: number | null; stdout: string; stderr: string; outputs: Record<string, string> }

/** Parses $GITHUB_OUTPUT: `key=value` lines and `key<<DELIMITER` blocks. */
export const parseOutputs = (text: string) => {
  const outputs: Record<string, string> = {}
  const lines = text.split('\n')
  for (let index = 0; index < lines.length; index += 1) {
    const block = /^([\w-]+)<<(\w+)$/.exec(lines[index])
    if (block) {
      const end = lines.indexOf(block[2], index + 1)
      outputs[block[1]] = lines.slice(index + 1, end).join('\n')
      index = end
      continue
    }
    const equals = lines[index].indexOf('=')
    if (/^[\w-]+=/.test(lines[index])) outputs[lines[index].slice(0, equals)] = lines[index].slice(equals + 1)
  }
  return outputs
}

export class TestRepo {
  readonly root = mkdtempSync(join(tmpdir(), 'github-flow-'))
  readonly origin = join(this.root, 'origin.git')
  readonly work = join(this.root, 'work')
  readonly bin = join(this.root, 'bin')

  constructor() {
    mkdirSync(this.bin)
    git(this.root, 'init', '--bare', '--initial-branch=main', this.origin)
    git(this.root, 'clone', '-q', this.origin, this.work)
    git(this.work, 'checkout', '-q', '-b', 'main')
    this.commitPackage('1.0.0', 'chore: first')
    git(this.work, 'push', '-q', 'origin', 'main')
    git(this.work, 'push', '-q', 'origin', 'main:refs/heads/develop')
    git(this.work, 'checkout', '-q', '-b', 'develop', '--track', 'origin/develop')
  }

  remove() {
    rmSync(this.root, { recursive: true, force: true })
  }

  /** Writes package.json with the version and commits it. */
  commitPackage(version: string, message: string, extra = '') {
    writeFileSync(
      join(this.work, 'package.json'),
      `{\n  "name": "web",\n  "private": true,\n  "version": "${version}",\n  "type": "module"${extra}\n}\n`,
    )
    git(this.work, 'add', '-A')
    git(this.work, 'commit', '-q', '-m', message)
  }

  commitFile(name: string, text: string, message: string) {
    writeFileSync(join(this.work, name), text)
    git(this.work, 'add', '-A')
    git(this.work, 'commit', '-q', '-m', message)
  }

  version(cwd = this.work) {
    return (JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')) as { version: string }).version
  }

  remoteVersion(branch: string) {
    return (JSON.parse(git(this.work, '--git-dir', this.origin, 'show', `${branch}:package.json`)) as { version: string })
      .version
  }

  /** Runs a script of .github/scripts in the working clone. */
  run(script: string, args: string[], env: Record<string, string> = {}, cwd = this.work): ScriptResult {
    const outputFile = join(this.root, 'github-output')
    writeFileSync(outputFile, '')
    const result = spawnSync('bash', [join(SCRIPTS, script), ...args], {
      cwd,
      encoding: 'utf8',
      env: cleanEnv({ GITHUB_OUTPUT: outputFile, ...env }),
    })
    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
      outputs: parseOutputs(readFileSync(outputFile, 'utf8')),
    }
  }
}
