// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { DraftSave, PromptFile, SavedDraft } from '@shared/protocol'

export interface StoredDraft extends SavedDraft {
  key: string
  files: PromptFile[]
}

export interface DraftStore {
  load(): Promise<StoredDraft[]>
  save(key: string, draft: DraftSave): Promise<void>
  forget(key: string): void
  saving(): Promise<void> | undefined
}
