import { describe, expect, it } from 'vitest'
import { parseTaskQuery } from '../../../../../../shared/work-items/task-query'
import { shouldSoftHideTaskPageGitHubWorkItem } from './task-page-github-work-item-filter-membership'

describe('shouldSoftHideTaskPageGitHubWorkItem', () => {
  it('keeps an assignee-filtered row when its list payload omitted assignees', () => {
    expect(
      shouldSoftHideTaskPageGitHubWorkItem({
        item: { state: 'open' },
        query: parseTaskQuery('is:open assignee:alice'),
        viewerLogin: null,
        skipMeQualifiers: false
      })
    ).toBe(false)
  })

  it('hides a row whose present assignee list excludes the requested login', () => {
    expect(
      shouldSoftHideTaskPageGitHubWorkItem({
        item: { state: 'open', assignees: [] },
        query: parseTaskQuery('is:open assignee:alice'),
        viewerLogin: null,
        skipMeQualifiers: false
      })
    ).toBe(true)
    expect(
      shouldSoftHideTaskPageGitHubWorkItem({
        item: { state: 'open', assignees: [{ login: 'Alice', name: null, avatarUrl: '' }] },
        query: parseTaskQuery('is:open assignee:alice'),
        viewerLogin: null,
        skipMeQualifiers: false
      })
    ).toBe(false)
  })

  it('keeps a review-requested row when the list payload omitted review requests', () => {
    expect(
      shouldSoftHideTaskPageGitHubWorkItem({
        item: { state: 'open' },
        query: parseTaskQuery('is:pr review-requested:alice'),
        viewerLogin: null,
        skipMeQualifiers: false
      })
    ).toBe(false)
  })
})
