import { homedir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Repo } from '../../shared/repository/repo-types'
import type { RuntimeWorktreeRecord } from '../../shared/worktree/catalog/runtime-worktree-contracts'
import {
  matchRepos,
  matchWorktrees,
  maybeResolveLocalPath,
  normalizePathKey
} from './open-target-matchers'

describe('tilde path selectors', () => {
  it('resolves bare and slash-prefixed tilde paths against the user home', () => {
    expect(maybeResolveLocalPath('~', '/work')).toBe(normalizePathKey(homedir()))
    expect(maybeResolveLocalPath('~/repo', '/work')).toBe(
      normalizePathKey(path.resolve(homedir(), 'repo'))
    )
  })

  it('resolves path:~/repo for project and workspace selectors', () => {
    const repoPath = path.resolve(homedir(), 'repo')
    const repo = {
      id: 'repo-1',
      path: repoPath,
      displayName: 'repo',
      badgeColor: '#000000',
      addedAt: 0
    } satisfies Repo
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the matcher reads only id, path, branch, displayName and isArchived.
    const worktree = {
      id: 'repo-1::home-repo',
      path: repoPath,
      branch: 'main',
      displayName: 'repo',
      isArchived: false
    } as unknown as RuntimeWorktreeRecord

    expect(matchRepos([repo], 'path:~/repo', '/work', null)).toEqual([repo])
    expect(matchWorktrees([worktree], 'path:~/repo', '/work', null)).toEqual([worktree])
  })

  it.skipIf(process.platform !== 'win32')('resolves Windows backslash tilde paths', () => {
    expect(maybeResolveLocalPath('~\\repo', 'C:\\work')).toBe(
      normalizePathKey(path.resolve(homedir(), 'repo'))
    )
  })
})
