// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { homedir } from 'os'
import { runGit } from './git-run'

export const git = (cwd: string, args: string[], env?: Record<string, string>): Promise<string> => runGit(cwd, args, { env })

export function gitSentence(e: unknown): string {
  const text = e instanceof Error ? e.message : String(e)
  const line = text.split('\n').map((l) => l.trim()).find((l) => /^(fatal|error):/.test(l))
  return (line ?? text).replace(/^(fatal|error):\s*/, '').replaceAll(homedir(), '~')
}

export async function gitOrSentence(cwd: string, args: string[], env?: Record<string, string>): Promise<string> {
  try {
    return await git(cwd, args, env)
  } catch (e) {
    throw new Error(gitSentence(e))
  }
}
