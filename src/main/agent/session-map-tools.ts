// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { createSdkMcpServer, type McpSdkServerConfigWithInstance } from '@anthropic-ai/claude-agent-sdk'
import type { AppToolServer } from '../ports/app-tool-host'
import { SESSION_MAP_SERVER } from '../app-mcp-names'
import { sdkTools } from './app-tool-sdk'

export const SESSION_MAP_TOOL_RULE = `mcp__${SESSION_MAP_SERVER}__*`

export function createSessionMapServer(appTools: readonly AppToolServer[], sessionId: string): McpSdkServerConfigWithInstance | undefined {
  const sessionMap = appTools.find((server) => server.name === SESSION_MAP_SERVER)
  return sessionMap && createSdkMcpServer({ name: SESSION_MAP_SERVER, version: '1.0.0', tools: sdkTools(sessionMap, sessionId) })
}
