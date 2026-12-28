// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, win32 } from 'node:path'
import { logger } from '../platform/logger'

const log = logger('powershell-env')

const PWSH = 'pwsh.exe'
const PWSH_HOME = 'C:\\Program Files\\PowerShell\\7'
const PROFILES = ['profile.ps1', 'Microsoft.PowerShell_profile.ps1']
const MARK = '__SHANFLOW_ENV__'
const READ_TIMEOUT_MS = 20_000
const READ_ENV = `[Console]::OutputEncoding = [Text.Encoding]::UTF8; '${MARK}' + (@{ at = (Get-Location).Path; env = [Environment]::GetEnvironmentVariables() } | ConvertTo-Json -Compress) + '${MARK}'`

type Run = (file: string, command: string, cwd: string) => Promise<string>

export interface PowershellDeps {
  documents: string
  env: NodeJS.ProcessEnv
  exists: (path: string) => boolean
  run: Run
}

const runPowershell: Run = (file, command, cwd) =>
  new Promise((done) => {
    const child = execFile(file, ['-Command', command], { cwd, timeout: READ_TIMEOUT_MS, windowsHide: true, maxBuffer: 1 << 20 }, (err, stdout) => {
      if (err) log.warn(`the PowerShell profile could not be read: ${err.message}`)
      done(stdout)
    })
    child.stdin?.end()
  })

function parse(out: string): { at: string; env: Record<string, string> } | undefined {
  try {
    return JSON.parse(out.split(MARK)[1] ?? '') as { at: string; env: Record<string, string> }
  } catch {
    return undefined
  }
}

export async function readPowershellEnv({ documents, env, exists, run }: PowershellDeps): Promise<NodeJS.ProcessEnv> {
  const dirs = [...(env.PATH ?? '').split(win32.delimiter).filter(Boolean), PWSH_HOME]
  const pwsh = dirs.map((dir) => win32.join(dir, PWSH)).find(exists)
  const profiles = join(documents, pwsh ? 'PowerShell' : 'WindowsPowerShell')
  if (!PROFILES.some((name) => exists(join(profiles, name)))) return process.env
  const start = `${env.SystemDrive ?? 'C:'}\\`
  const read = parse(await run(pwsh ?? 'powershell.exe', READ_ENV, start))
  return !read || read.at === start ? process.env : { ...env, ...read.env, PWD: read.at }
}

export function powershellEnv(documents: string): () => Promise<NodeJS.ProcessEnv> {
  let reading: Promise<NodeJS.ProcessEnv> | undefined
  return () => (reading ??= readPowershellEnv({ documents, env: process.env, exists: existsSync, run: runPowershell }))
}
