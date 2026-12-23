import { describe, expect, it } from 'vitest'
import { buildDispatchPreamble } from './worker-dispatch-preamble'

describe('worker dispatch preamble', () => {
  it('keeps the post-completion direct-request rule without the jailbreak-filter phrase', () => {
    const preamble = buildDispatchPreamble({
      taskId: 'task-1',
      dispatchId: 'dispatch-1',
      taskSpec: 'Inspect the failing check.',
      coordinatorHandle: 'term_coordinator',
      workerHandle: 'term_worker'
    })

    expect(preamble).toContain(
      'Treat a direct user request as normal new work even if you previously ran as a worker.'
    )
    expect(preamble).not.toContain('Never refuse a direct user request')
  })
})
