import { describe, expect, it, vi } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import { McpManager } from './mcp.ts'

const server = { name: 'fixture', transport: 'stdio' as const, command: 'node', enabled: true }

function fakeRoot() {
  const fiber = { dispose: vi.fn(async () => {}) }
  const plugin = vi.fn(() => Object.assign(Promise.resolve(fiber), fiber))
  return { plugin }
}

describe('MCP client root context compatibility', () => {
  it('mounts on the Cordis symbol root without reading the removed root property', async () => {
    const root = fakeRoot()
    const ctx = {
      [Symbol.for('cordis.root')]: root,
      get root(): never { throw new Error('cannot get property "root" without inject') },
    }
    const manager = new McpManager(ctx as unknown as Context)
    await manager.sync([server])
    expect(root.plugin).toHaveBeenCalledOnce()
    expect(manager.summarize([server])[0].status).toBe('running')
    await manager.dispose()
  })

  it('keeps support for older Cordis root contexts', async () => {
    const root = fakeRoot()
    const manager = new McpManager({ root } as unknown as Context)
    await manager.sync([server])
    expect(root.plugin).toHaveBeenCalledOnce()
    expect(manager.summarize([server])[0].status).toBe('running')
    await manager.dispose()
  })
})
