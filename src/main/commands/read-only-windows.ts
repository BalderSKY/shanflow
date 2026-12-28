// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Word } from './read-only-flags'

const PROGRAMS = new Set(['git', 'rg'])
const BARE = String.raw`-\w+|--[\w=./~-]*|[\w./\\:=~+*?][\w./\\:=~+*?-]*`
const QUOTED = String.raw`"((?:(?!["$%${'`'}])[ -~])*(?!["$%\\${'`'}])[ -~])"`
const TOKEN = new RegExp(String.raw`[ \t]*(?:(\|\|?|&&|;)|(?:(${BARE})|${QUOTED})(?=[ \t|&;]|$))`, 'y')
const MERGED_ERRORS = /(^|\s)2>&1(?=\s|$|[|;])/g

export function windowsCommands(line: string): Word[][] | undefined {
  const text = line.replace(MERGED_ERRORS, '$1').trim()
  const commands: Word[][] = [[]]
  for (let at = 0; at < text.length; at = TOKEN.lastIndex) {
    TOKEN.lastIndex = at
    const token = TOKEN.exec(text)
    if (!token) return undefined
    const [, join, bare, quoted] = token
    if (join) commands.push([])
    else commands.at(-1)!.push({ text: bare ?? quoted!, glob: '' })
  }
  return commands.every((words) => PROGRAMS.has(words[0]?.text ?? '')) ? commands : undefined
}
