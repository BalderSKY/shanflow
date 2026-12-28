// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { PromptFile } from './session-options'

export const NEW_DRAFT = 'new'

export interface SavedDraft {
  body: string
  parts: Record<string, string>
}

export interface DraftSave extends SavedDraft {
  keep: string[]
  files: PromptFile[]
}

export interface DraftApi {
  loadDrafts(): Promise<Record<string, SavedDraft>>
  saveDraft(key: string, draft: DraftSave | null): Promise<void>
}
