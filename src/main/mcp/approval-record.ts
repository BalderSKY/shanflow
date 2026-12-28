// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { McpApproval, SettingsSourceSlice } from '../ports'

export interface McpApprovalDeps {
  sources(projectPath: string): Promise<SettingsSourceSlice[]>
  ownPart(projectPath: string, local: SettingsSourceSlice): Promise<Pick<SettingsSourceSlice, 'enableAll' | 'enabled'>>
}

const union = (lists: (string[] | undefined)[]): string[] => [...new Set(lists.flatMap((l) => l ?? []))]

export function resolveApproval(sources: SettingsSourceSlice[]): McpApproval {
  const counts = sources.filter((s) => s.source === 'user' || s.source === 'managed' || s.source === 'local')
  const approveAll = counts.some((s) => s.source === 'managed' && s.enableAll)
    ? 'organization'
    : counts.some((s) => s.enableAll)
      ? 'user'
      : null
  return {
    approved: union(counts.map((s) => s.enabled)),
    rejected: union(sources.filter((s) => s.source !== 'flag').map((s) => s.disabled)),
    approveAll
  }
}

export async function readMcpApproval(projectPath: string, deps: McpApprovalDeps): Promise<McpApproval> {
  const sources = await deps.sources(projectPath)
  const owned = sources.map(async (s) => {
    if (s.source !== 'local' || !(s.enableAll || s.enabled?.length)) return s
    return { source: s.source, ...(s.disabled ? { disabled: s.disabled } : {}), ...(await deps.ownPart(projectPath, s)) }
  })
  return resolveApproval(await Promise.all(owned))
}
