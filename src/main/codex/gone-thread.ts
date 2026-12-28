// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { existsSync } from 'node:fs'
import { classifyRpcError, type RpcErrorKind } from './errors'

const UNKNOWN: ReadonlySet<RpcErrorKind> = new Set(['no-rollout', 'not-found', 'not-loaded'])

export function threadUnknown(err: unknown, file?: string | null): boolean {
  const kind = classifyRpcError(err)
  return UNKNOWN.has(kind) || (kind === 'rollout-missing' && !!file && !existsSync(file))
}
