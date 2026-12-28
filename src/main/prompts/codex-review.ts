// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
export const CODEX_REVIEW_GUIDANCE = [
  '## This session is a review',
  "Look at the changes and report what you find, but change nothing. Commands run in a read-only sandbox: reading and searching work, and a command that writes a file, tests and builds included, fails. Don't ask to run a command outside the sandbox, for more access, or to edit a file: each is turned down without asking the user. The user's own MCP servers are off. If a check needs one of these, leave it out and say in your report that you didn't run it."
].join('\n')
