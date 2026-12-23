// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest'
import { pasteTextIntoTextControl } from './text-control-paste'

describe('pasteTextIntoTextControl maxLength', () => {
  it('stops a chunked paste at the control character limit', async () => {
    const target = document.createElement('textarea')
    target.maxLength = 8_000
    document.body.appendChild(target)
    target.focus()

    const result = await pasteTextIntoTextControl(target, 'x'.repeat(70_000), {
      yieldToEventLoop: async () => {}
    })

    expect(result).toMatchObject({ status: 'pasted', mode: 'chunked' })
    expect(target.value).toBe('x'.repeat(8_000))
  })
})
