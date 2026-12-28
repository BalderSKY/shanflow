// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { ConversationLimits } from '@shared/protocol'

export interface ConversationLimitsService {
  read(): Promise<ConversationLimits>
  save(days: number | null): void
  fileOf(projectId: string): Promise<string | undefined>
}
