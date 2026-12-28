// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { guardedPaths, otherWorktrees, worktreeRecords } from '../guarded-files'
import { modeTuple } from './options'
import type { JsonValue } from './server/protocol/serde_json/JsonValue'
import type { SandboxMode } from './server/protocol/v2/SandboxMode'
import type { SandboxPolicy } from './server/protocol/v2/SandboxPolicy'

export interface WriteLock {
  thread: { sandbox?: SandboxMode }
  turn: { sandboxPolicy?: SandboxPolicy }
  config: Record<string, JsonValue>
}

const PROFILE = 'shanflow_write'

export function writeLock(cwd: string, gitRoots: string[], network: boolean, bypass: boolean): WriteLock {
  if (process.platform === 'win32') {
    const { sandbox, sandboxPolicy } = modeTuple('acceptEdits', [cwd, ...gitRoots], network)
    return { thread: { sandbox }, turn: { sandboxPolicy }, config: {} }
  }
  const others = bypass ? [] : [...worktreeRecords(gitRoots), ...otherWorktrees(cwd, gitRoots)]
  const filesystem = {
    ':root': 'read',
    ':tmpdir': 'write',
    ':slash_tmp': 'write',
    ...Object.fromEntries(others.map((path) => [path, 'read'])),
    ...Object.fromEntries([cwd, ...gitRoots].map((path) => [path, 'write'])),
    ...Object.fromEntries(guardedPaths(cwd, gitRoots).map((path) => [path, bypass ? 'write' : 'read'])),
    '/dev/null/shanflow-write': 'deny'
  }
  return { thread: {}, turn: {}, config: { default_permissions: PROFILE, [`permissions.${PROFILE}`]: { filesystem, network: { enabled: network } } } }
}
