// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { JsonValue } from './server/protocol/serde_json/JsonValue'
import type { ServerRequest } from './server/protocol/ServerRequest'
import type { AdditionalFileSystemPermissions } from './server/protocol/v2/AdditionalFileSystemPermissions'
import type { RpcConnection } from './server/rpc'
import { userMcpOff } from './cross-agent'
import { readLock } from './read-lock'

export async function reviewConfig(rpc: RpcConnection, cwd: string): Promise<Record<string, JsonValue>> {
  return { ...(await userMcpOff(rpc, cwd)), 'features.request_permissions_tool': false, ...readLock().config }
}

const writes = (fs: AdditionalFileSystemPermissions | null): boolean => !!fs?.write?.length || !!fs?.entries?.some((e) => e.access === 'write')

export function refusedInReview(req: ServerRequest): boolean {
  switch (req.method) {
    case 'item/commandExecution/requestApproval':
      return !req.params.networkApprovalContext
    case 'item/fileChange/requestApproval':
    case 'mcpServer/elicitation/request':
      return true
    case 'item/permissions/requestApproval':
      return writes(req.params.permissions.fileSystem)
    default:
      return false
  }
}
