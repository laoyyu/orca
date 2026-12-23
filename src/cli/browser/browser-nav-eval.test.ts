import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RuntimeClient } from '../runtime/client'
import { BROWSER_NAV_HANDLERS } from './browser-nav'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('orca eval output', () => {
  it.each([
    [
      { title: 'Example Domain', url: 'https://example.com/' },
      '{"title":"Example Domain","url":"https://example.com/"}'
    ],
    [
      [
        ['A', 'B'],
        ['C', 'D']
      ],
      '[["A","B"],["C","D"]]'
    ]
  ])('prints structured %j results as JSON', async (value, expected) => {
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the handler only calls the mocked RPC method and reads isRemote.
    const client = {
      isRemote: false,
      call: vi.fn(async () => ({
        id: '1',
        ok: true,
        result: { result: value, origin: 'cli' },
        _meta: { runtimeId: 'local' }
      }))
    } as unknown as RuntimeClient
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})

    await BROWSER_NAV_HANDLERS.eval!({
      flags: new Map([
        ['expression', '({})'],
        ['page', 'page-1']
      ]),
      client,
      cwd: process.cwd(),
      json: false
    })

    expect(log).toHaveBeenCalledExactlyOnceWith(expected)
  })
})
