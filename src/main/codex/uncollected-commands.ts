// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { open } from 'node:fs/promises'
import type { RpcConnection } from './server/rpc'

const MARK = '"text":"<command_sessions>'
const CHUNK = 1024 * 1024
const OVERLAP = 16 * 1024

export async function uncollectedCommands(rpc: Pick<RpcConnection, 'request'>, threadId: string): Promise<ReadonlySet<string>> {
  const { path } = (await rpc.request('thread/read', { threadId })).thread
  return new Set(path ? (await lastTold(path)).split(/\W+/) : [])
}

async function lastTold(path: string): Promise<string> {
  const file = await open(path, 'r')
  try {
    for (let end = (await file.stat()).size; end > 0; end -= CHUNK) {
      const start = Math.max(0, end - CHUNK)
      const { buffer, bytesRead } = await file.read(Buffer.alloc(end - start + OVERLAP), 0, end - start + OVERLAP, start)
      const at = buffer.lastIndexOf(MARK)
      if (at >= 0) return buffer.toString('utf8', at + MARK.length, bytesRead).split('</', 1)[0]!
    }
    return ''
  } finally {
    await file.close()
  }
}
