// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { SESSION_MAP_TOOL_PREFIX, isSessionMapTool } from '@shared/tool-kind'

export const sessionMapLabel = (toolName: string): string | undefined => (isSessionMapTool(toolName) ? 'Session map' : undefined)

export function sessionMapSubtitle(toolName: string): string | undefined {
  if (!isSessionMapTool(toolName)) return undefined
  return toolName === `${SESSION_MAP_TOOL_PREFIX}session_map_read` ? 'read the map' : 'update the map'
}
