// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { READING_COMMANDS } from './antigravity-review'

const REFUSED =
  "Editing a file, any other command (tests and builds included), a workflow and the user's own MCP tools are refused, and the user can't allow them here. Don't look for a way around that: if a check needs one of them, leave it out and say in your report that you didn't run it."

export const CLAUDE_REVIEW_GUIDANCE = `This session is a review: look at the changes and report what you find, but change nothing. You may read and search files, and run commands that only read: ${READING_COMMANDS}. ${REFUSED}`

export const REVIEW_REFUSAL = `Refused: this session is a review, so it only reads. The commands that run here are ${READING_COMMANDS}. ${REFUSED}`
