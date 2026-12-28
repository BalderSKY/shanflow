// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
const WORD = /(?:"(?:[^"\\]|\\[^])*"|'[^']*'|\\[^]|[^\s"'\\;&|()<>`])+/g
const PART = /"((?:[^"\\]|\\[^])*)"|'([^']*)'|\\([^])/g
const ESCAPED = /\\(["\\$`])/g
const DEEPEST = 4
const PLAIN = /^[A-Za-z0-9 \t_./:@%+,='"-]+$/

export const isPlainLine = (command: string): boolean => PLAIN.test(command)

export const replaceWords = (command: string, use: (word: string) => string): string => command.replace(WORD, use)

export const unquote = (word: string): string =>
  word.replace(PART, (_, double?: string, single?: string, escaped?: string) => double?.replace(ESCAPED, '$1') ?? single ?? escaped!)

export function nestedWords(command: string, depth = DEEPEST): string[] {
  return (command.match(WORD) ?? []).flatMap((word) => {
    const value = unquote(word)
    return depth && /[\s"'\\]/.test(value) ? [value, ...nestedWords(value, depth - 1)] : [value]
  })
}
