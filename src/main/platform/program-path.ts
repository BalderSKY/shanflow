// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { existsSync } from 'fs'
import { win32 } from 'path'

const valueOf = (env: NodeJS.ProcessEnv, name: string): string => {
  const key = Object.keys(env).find((k) => k.toUpperCase() === name)
  return (key && env[key]) || ''
}

export function programPath(name: string, env: NodeJS.ProcessEnv = process.env, platform = process.platform, exists: (path: string) => boolean = existsSync): string {
  if (platform !== 'win32' || win32.isAbsolute(name)) return name
  const file = win32.extname(name) ? name : `${name}.exe`
  const folders = valueOf(env, 'PATH').split(';').map((dir) => dir.replaceAll('"', '').trim())
  const found = folders.filter((dir) => win32.isAbsolute(dir)).map((dir) => win32.join(dir, file)).find(exists)
  return found ?? win32.join(valueOf(env, 'SYSTEMROOT') || 'C:\\Windows', 'System32', file)
}
