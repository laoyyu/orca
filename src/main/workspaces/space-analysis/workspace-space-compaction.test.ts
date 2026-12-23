import { describe, expect, it } from 'vitest'
import type {
  WorkspaceSpaceItem,
  WorkspaceSpaceWorktree
} from '../../../shared/workspace-disk-space/workspace-space-types'
import { compactWorkspaceSpaceItems } from '../../../shared/workspace-disk-space/workspace-space-compaction'
import { stripTopLevelItems } from './workspace-space-snapshot-rows'

function items(count: number): WorkspaceSpaceItem[] {
  return Array.from({ length: count }, (_, index) => ({
    name: `item-${index}`,
    path: `/repo/item-${index}`,
    kind: 'file' as const,
    sizeBytes: count - index
  }))
}

function row(overrides: Partial<WorkspaceSpaceWorktree>): WorkspaceSpaceWorktree {
  return {
    worktreeId: 'repo::/repo',
    repoId: 'repo',
    repoDisplayName: 'repo',
    repoPath: '/repo',
    displayName: 'repo',
    path: '/repo',
    branch: 'main',
    isMainWorktree: true,
    isRemote: false,
    isSparse: false,
    canDelete: false,
    lastActivityAt: 0,
    status: 'ok',
    error: null,
    scannedAt: 1,
    sizeBytes: 1225,
    reclaimableBytes: 0,
    skippedEntryCount: 0,
    topLevelItems: [],
    omittedTopLevelItemCount: 0,
    omittedTopLevelSizeBytes: 0,
    ...overrides
  }
}

describe('workspace space top-level compaction', () => {
  it('counts each omitted top-level item and byte once in folder details and saved scans', () => {
    const compact = compactWorkspaceSpaceItems(items(49))
    const visible = compact.topLevelItems

    expect(visible).toHaveLength(47)
    expect(visible.some((item) => item.kind === 'other')).toBe(false)
    expect(compact.omittedTopLevelItemCount).toBe(2)
    expect(compact.omittedTopLevelSizeBytes).toBe(3)

    const stripped = stripTopLevelItems({
      scannedAt: 1,
      totalSizeBytes: 1225,
      reclaimableBytes: 0,
      worktreeCount: 1,
      scannedWorktreeCount: 1,
      unavailableWorktreeCount: 0,
      repos: [],
      worktrees: [row({ ...compact })]
    }).worktrees[0]!

    expect(stripped.omittedTopLevelItemCount).toBe(49)
    expect(stripped.omittedTopLevelSizeBytes).toBe(1225)
  })

  it('folds a legacy synthetic Other row without counting it again', () => {
    const compact = compactWorkspaceSpaceItems(items(49))
    const legacyOther: WorkspaceSpaceItem = {
      name: 'Other',
      path: '',
      kind: 'other',
      sizeBytes: compact.omittedTopLevelSizeBytes
    }
    const stripped = stripTopLevelItems({
      scannedAt: 1,
      totalSizeBytes: 1225,
      reclaimableBytes: 0,
      worktreeCount: 1,
      scannedWorktreeCount: 1,
      unavailableWorktreeCount: 0,
      repos: [],
      worktrees: [
        row({
          ...compact,
          topLevelItems: [...compact.topLevelItems, legacyOther]
        })
      ]
    }).worktrees[0]!

    expect(stripped.omittedTopLevelItemCount).toBe(49)
    expect(stripped.omittedTopLevelSizeBytes).toBe(1225)
  })
})
