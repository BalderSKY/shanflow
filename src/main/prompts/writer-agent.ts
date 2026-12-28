// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
export const WRITER_DENIED =
  "Not started: the user denied it. You can start it again without writes, so it only reads, or make the change yourself. Don't ask for the same start again unless the user does."

export const WORKFLOW_READS_ONLY =
  "This workflow was started without writes: true, so its agents can't change files. Start it again with writes: true, and the user is asked once for all its agents."

export const SHARED_FOLDER = 'You may edit in this folder. Leave unrelated changes alone.'

export const MAY_MAKE_WORKTREE =
  'If edits would collide, you may make a git worktree under .claude/worktrees/, commit there and report its path and branch.'

export const NO_NEW_WORKTREE =
  "Don't make a git worktree: it would be refused. If your edits would collide with other uncommitted work, leave those files untouched and say so in your report, and the session that started you can restart you with worktree: true."

export const OTHER_WORKTREES_NOTE = "You can't change the project's other git worktrees."

export const GUARDED_FILES_NOTE =
  "You can't change the files that decide what may run: settings, hooks, skills, agents and commands in .claude; .mcp.json; anything in .codex; hooks, MCP and plugin files in .agents; settings, hooks, MCP and plugin files in .gemini; and git's hooks and config. Memories, instructions files (CLAUDE.md, AGENTS.md, GEMINI.md) and .agents/skills aren't covered. Don't try to change a covered file: a refusal can end your run. If the task needs such a change, name the file and give the exact edit in your report, and the session that started you can make it."

export const GUARDED_FILE_REFUSAL =
  "A background agent can't change this file, because it decides what may run. Name the file in your report and say what should change, and the session that started you can make it."
