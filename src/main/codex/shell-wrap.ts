// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { CommandAction } from './server/protocol/v2/CommandAction'

const WRAPPED = /^((?:'[^']*'|"(?:[^"\\]|\\.)*"|\\.|[^\s'"\\])+)\s+(?:-l?c|(?:-[nN]o\w+\s+)*-[cC]ommand)\s+(.+)$/s
const SHELL_NAME = /(?:^|\/)(?:bash|zsh|sh)$|(?:^|[\\/])(?:powershell|pwsh)(?:\.exe)?$/i
const SYSTEM_SHELL = /^(?:(?:\/usr(?:\/local)?|\/opt\/homebrew)?\/bin\/)?(?:bash|zsh|sh)$/
const SYSTEM_POWERSHELL =
  /^(?:[a-z]:\\(?:windows\\\w+\\windowspowershell\\v1\.0|program files\\(?:powershell\\\d[\w.-]*|windowsapps\\microsoft\.powershell_[\w.-]+)|users\\[^\\]+\\appdata\\local\\microsoft\\windowsapps)\\)?(?:powershell|pwsh)(?:\.exe)?$/i
const ONE_WORD = /^(?:'[^']*'|"(?:[^"\\]|\\.)*"|\\.|[^\s'"\\])+$/s
const WORD_PART = /'([^']*)'|"((?:[^"\\]|\\.)*)"|\\(.)|([^\s'"\\]+)/gs

function wordPart(m: RegExpMatchArray): string {
  if (m[2] !== undefined) return m[2].replace(/\\(["\\$`])/g, '$1')
  return m[1] ?? m[3] ?? m[4] ?? ''
}

const unquoted = (word: string): string => [...word.matchAll(WORD_PART)].map(wordPart).join('')

function shellCall(command: string): { script: string; real: boolean } | undefined {
  const [, program = '', script = ''] = WRAPPED.exec(command.trim()) ?? []
  const shell = unquoted(program)
  if (!SHELL_NAME.test(shell)) return undefined
  return { script, real: SYSTEM_SHELL.test(shell) || SYSTEM_POWERSHELL.test(shell) || shell === process.env.SHELL }
}

export function unwrapShell(command: string): string {
  const call = shellCall(command)
  return call?.real && ONE_WORD.test(call.script) ? unquoted(call.script) : command
}

export const actionsOf = (item: { command: string; commandActions: CommandAction[] }): CommandAction[] =>
  shellCall(item.command)?.real === false ? [] : item.commandActions
