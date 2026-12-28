// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
export const SHELL_READ_IN = '/'

const SHELL_LOCAL: ReadonlySet<string> = new Set(['PWD', 'OLDPWD', 'SHLVL', '_'])

export function movedShellEnv(loginEnv: NodeJS.ProcessEnv): NodeJS.ProcessEnv | undefined {
  if (loginEnv === process.env || loginEnv.PWD === SHELL_READ_IN) return undefined
  return Object.fromEntries(Object.entries(loginEnv).filter(([key]) => !SHELL_LOCAL.has(key)))
}
