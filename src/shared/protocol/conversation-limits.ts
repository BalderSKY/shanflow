// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { ProjectId } from './brand'

export const DEFAULT_KEEP_DAYS = 30
export const KEEP_FOREVER_DAYS = 99_999

export interface ConversationLimits {
  user?: number
  organization?: number
  project?: { projectId: ProjectId; name: string; days: number }
}

export interface ConversationLimitsApi {
  getConversationLimits(): Promise<ConversationLimits>
  setConversationLimit(days: number | null): Promise<ConversationLimits>
  openProjectLimitFile(projectId: string): Promise<void>
}
