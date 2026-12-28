// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { lstatSync } from 'fs'
import { dirname, join, relative } from 'path'
import { runGit } from '../vcs/git-run'

const GIT_TIMEOUT_MS = 2_000

function isSymlinkOrUnreadable(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink()
  } catch (e) {
    return (e as NodeJS.ErrnoException).code !== 'ENOENT'
  }
}

function exists(path: string): boolean {
  try {
    lstatSync(path)
    return true
  } catch (e) {
    return (e as NodeJS.ErrnoException).code !== 'ENOENT'
  }
}

export async function isLocalSettingsTracked(projectPath: string, file: string): Promise<boolean> {
  const claudeDir = dirname(file)
  if (isSymlinkOrUnreadable(claudeDir) || isSymlinkOrUnreadable(file) || exists(join(claudeDir, '.git'))) {
    return true
  }
  const pathspec = `:(icase)${relative(projectPath, file).split('\\').join('/')}`
  try {
    await runGit(projectPath, ['ls-files', '--error-unmatch', '--', pathspec], { timeout: GIT_TIMEOUT_MS, env: { GIT_LITERAL_PATHSPECS: '', LC_ALL: 'C' } })
    return true
  } catch (e) {
    const { code } = e as { code?: string | number | null }
    return code !== 'ENOENT' && code !== 1
  }
}
