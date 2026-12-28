// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
const GIT_READS = '`git` with diff, log, show, status, blame, grep, ls-files or rev-parse right after it'
export const READING_COMMANDS =
  `${GIT_READS}, and \`rg\`, \`grep\`, \`find\`, \`ls\`, \`cat\`, \`head\`, \`tail\`, \`wc\` and \`sed -n\`, on their own or joined with \`|\` or \`&&\`, without \`cd\`, variables, braces or output redirects, with search patterns in quotes and long flags written in full (\`grep -r\`, never \`-R\`)`
const WINDOWS_COMMANDS =
  `${GIT_READS}, and \`rg\`, on their own or joined with \`|\` or \`;\`. No other command counts as reading here, cmdlets included. Write long flags in full, put double quotes, never single ones, around a whole argument that has more than letters, digits and path characters, and use no variables, \`%\`, \`^\` or output redirects`

export const agyReviewGuidance = (platform: NodeJS.Platform = process.platform): string =>
  `This session is a review: look at the changes and report what you find, but change nothing. You may read and search files in this folder, and run commands that only read: ${platform === 'win32' ? WINDOWS_COMMANDS : READING_COMMANDS}. Editing a file, any other command (tests and builds included) and the user's own MCP tools are turned down, and that ends your turn before you can report. If a check needs one of them, leave it out and say in your report that you didn't run it.`
