// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { isAbsolute, resolve } from 'node:path'
import { nestedWords } from './shell-words'

const PLAIN = String.raw`\p{L}\p{M}\p{N}_./+\-`
const WORD = String.raw`(?:(?:[A-Za-z]:/)?[${PLAIN}][${PLAIN}@]*|"[${PLAIN}@ (),']+"|'[${PLAIN}@ (),]+')`
const SIMPLE_DELETE = new RegExp(String.raw`^ *(?:(?:/usr)?/bin/)?(?:rm|rmdir)(?: +${WORD})+ *$`, 'u')
const WORDS = new RegExp(WORD, 'gu')
const HIDDEN = /[\p{C}\p{DI}\p{Zl}\p{Zp}]/u
const FLAGS = /^-[frRivd]+$/
const DOTS = /^\.{2,}$/

const segments = (path: string): string[] => path.split(/[\\/]/)
const isFull = (path: string): boolean => (process.platform === 'win32' ? /^[A-Za-z]:\//.test(path) : isAbsolute(path))
const unquoted = (word: string): string => word.replace(/^(["'])(.*)\1$/, '$2')

export function deleteTargets(command: string, from?: string): string[] | undefined {
  if (HIDDEN.test(command) || !SIMPLE_DELETE.test(command)) return undefined
  const words = command.match(WORDS)!.slice(1).map(unquoted)
  const first = words.findIndex((w) => !w.startsWith('-') || w === '--')
  if (first < 0 || !words.slice(0, first).every((f) => FLAGS.test(f))) return undefined
  const ended = words[first] === '--'
  const targets = words.slice(ended ? first + 1 : first)
  if (!targets.length || (!ended && targets.some((t) => t.startsWith('-')))) return undefined
  const readable = (t: string): boolean => isFull(t) || (from !== undefined && !t.startsWith('/'))
  if (!targets.every(readable) || targets.some((t) => segments(t).some((s) => DOTS.test(s)))) return undefined
  return [...new Set(targets.map((t) => resolve(from ?? '', t)))]
}

const DELETES = /(?:^|[\s;&|()`"'/\\])(?:rm|rmdir|unlink)(?=[\s;&|)`"']|$)|\s-delete\b/

export const mentionsDelete = (command: string): boolean => DELETES.test(command)

const HOME_MARK = '\uE000'
const CWD_MARK = '\uE001'
const SESSION_MARK = '\uE002'

const ALL_OF_IT = /^(?=.*[*?\]])[*?.[\]!^]+$/

function withoutGlobTail(word: string): string {
  const parts = word.split('/')
  while (parts.length && ALL_OF_IT.test(parts.at(-1)!)) parts.pop()
  return parts.join('/') || (word.startsWith('/') ? '/' : '.')
}

export function namedPaths(command: string, cwd: string, { session, home }: { session: string; home: string }): string[] {
  const text = command
    .replace(/\\\r?\n/g, ' ')
    .replace(/\$\{HOME[^}]*\}|\$HOME\b|\$env:USERPROFILE\b|%USERPROFILE%/gi, HOME_MARK)
    .replace(/\$\{PWD[^}]*\}|\$PWD\b|\$\((?:pwd(?: -[LP])?)\)|`pwd`|(?<![\w./-])~\+/g, CWD_MARK)
    .replace(/\$\(git rev-parse --show-toplevel\)/g, SESSION_MARK)
    .replace(/\$\{(\w+)[^}]*\}/g, (_, name: string) => `$${name}`)
    .replace(/(?<![\w./\uE000-\uE002-])~(?=[/\\"'\s;&|)}*,]|$)/g, HOME_MARK)
    .replace(/(?<![\w./\uE000-\uE002-])~(?=\w)/g, '/Users/')
  const pieces = text.split(/[\s"'`;&|()<>{},=]+/)
  const words = new Set([...nestedWords(text), ...pieces, ...pieces.map((p) => p.replaceAll('\\', ''))].filter(Boolean).map(withoutGlobTail))
  return [...words].map((w) => resolve(cwd, w.replaceAll(HOME_MARK, () => home).replaceAll(CWD_MARK, () => cwd).replaceAll(SESSION_MARK, () => session)))
}

export function namesGit(path: string): boolean {
  return segments(path.toLowerCase()).some((s) => {
    const globAt = s.search(/[*?[]/)
    return s.endsWith('.git') || (globAt > 0 && s.startsWith('.') && '.git'.startsWith(s.slice(0, globAt)))
  })
}
