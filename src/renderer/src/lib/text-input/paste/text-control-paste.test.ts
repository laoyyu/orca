import { describe, expect, it } from 'vitest'
import { pasteTextIntoTextControl } from './text-control-paste'

function normalizedLineEndingTextarea(): HTMLTextAreaElement {
  const target = {
    type: 'textarea',
    isConnected: true,
    disabled: false,
    readOnly: false,
    value: '',
    selectionStart: 0,
    selectionEnd: 0,
    focus() {},
    dispatchEvent() {
      return true
    },
    setRangeText(replacement: string, start: number, end: number) {
      // HTML textareas normalize CR and CRLF to LF when their value is updated.
      this.value = `${this.value.slice(0, start)}${replacement}${this.value.slice(end)}`.replace(
        /\r\n?/g,
        '\n'
      )
      this.selectionStart = this.value.length
      this.selectionEnd = this.value.length
    }
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: pasteTextIntoTextControl only reads these HTMLTextAreaElement fields.
  return target as unknown as HTMLTextAreaElement
}

describe('pasteTextIntoTextControl', () => {
  it('keeps a CRLF pair together at the 16 KiB chunk boundary', async () => {
    const text = `${'a'.repeat(16_383)}\r\n${'b'.repeat(70_000)}`
    const target = normalizedLineEndingTextarea()

    const result = await pasteTextIntoTextControl(target, text, {
      yieldToEventLoop: async () => {}
    })

    expect(result).toMatchObject({ status: 'pasted', mode: 'chunked' })
    expect(target.value).toBe(text.replace(/\r\n/g, '\n'))
  })
})
