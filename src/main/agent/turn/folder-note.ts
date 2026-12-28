// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { HookCallback } from '@anthropic-ai/claude-agent-sdk'

const told = new Set<string>()

export const folderNoteHook = (conversation: string, note: string): HookCallback => async (input) => {
  if (input.hook_event_name !== 'UserPromptSubmit' || told.has(conversation)) return {}
  told.add(conversation)
  return { hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: note } }
}
