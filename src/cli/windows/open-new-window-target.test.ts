import { describe, expect, it, vi } from 'vitest'
import type { RuntimeWorktreeRecord } from '../../shared/worktree/catalog/runtime-worktree-contracts'
import { RuntimeClientError } from '../runtime/connection/types'
import type { RuntimeClient } from '../runtime/client'
import { resolveOpenNewWindowClaim } from './open-new-window-target'

// oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: resolveOpenNewWindowClaim reads only the workspace claim fields used here.
const workspace = {
  id: 'repo::/ws',
  path: '/ws',
  branch: 'main',
  displayName: 'ws',
  isArchived: false,
  hostId: undefined
} as unknown as RuntimeWorktreeRecord

function client(): RuntimeClient {
  const call = vi.fn(async (method: string, params?: { worktree?: string }) => {
    if (method === 'folderWorkspace.list') {
      return { result: { folderWorkspaces: [] } }
    }
    if (method === 'worktree.list') {
      return { result: { worktrees: [workspace], totalCount: 1, truncated: false } }
    }
    if (method === 'worktree.show' && params?.worktree === `id:${workspace.id}`) {
      return { result: { worktree: workspace } }
    }
    throw new RuntimeClientError('selector_not_found', 'not found')
  })
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: resolveOpenNewWindowClaim only calls the mocked RPC and reads isRemote.
  return { isRemote: false, call } as unknown as RuntimeClient
}

describe('resolveOpenNewWindowClaim current workspace aliases', () => {
  it.each(['current', 'active'])(
    'resolves --new-window %s from a workspace subfolder',
    async (selector) => {
      const claim = await resolveOpenNewWindowClaim({
        flags: new Map([['target', selector]]),
        client: client(),
        cwd: '/ws/src/cli'
      })

      expect(claim.claim).toMatchObject({ kind: 'workspace', workspaceKey: workspace.id })
    }
  )

  it('resolves --worktree current from a workspace subfolder', async () => {
    const claim = await resolveOpenNewWindowClaim({
      flags: new Map([['worktree', 'current']]),
      client: client(),
      cwd: '/ws/src/cli'
    })

    expect(claim.claim).toMatchObject({ kind: 'workspace', workspaceKey: workspace.id })
  })
})
