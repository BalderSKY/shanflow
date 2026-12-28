// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { canonicalPath } from '../allowed-root'
import type { GuestPage } from './guest-driver'
import { insideRoot, parseUrl } from './local-page'
import { readable, scopeOf, type FilePaths } from './page-files'

export const PROJECT_SCHEME = 'project-file'

const ADDRESS = new RegExp(`${PROJECT_SCHEME}://([0-9a-f]{32})(/?)`, 'g')
const opened = new Map<string, { root: string; scope: string }>()

export function isProjectUrl(url: string): boolean {
  return url.startsWith(`${PROJECT_SCHEME}://`)
}

export function guestUrl(page: Pick<GuestPage, 'sessionId' | 'root'> | undefined, url: string): string {
  if (!page || !url.startsWith('file:')) return url
  const { root, sessionId } = page
  const path = inRoot(root, url)
  const file = fileAt(root, new URL(`${PROJECT_SCHEME}://root/${path}`).pathname)
  const scope = file ? scopeOf(file) : ''
  const host = hostOf(scope ? `${sessionId}\0${scope}` : sessionId)
  opened.set(host, { root, scope })
  return `${PROJECT_SCHEME}://${host}/${path}`
}

export function shownUrl(url: string): string {
  return isProjectUrl(url) ? shownText(url) : url
}

export function shownText(text: string): string {
  return text.replace(ADDRESS, (address, host: string, slash: string) => {
    if (!slash) return 'file://'
    const at = opened.get(host)
    return at ? folderUrl(at.root) : address
  })
}

export function loadError(url: string, reason: string): string {
  return isProjectUrl(url) && reason === 'ERR_FAILED' ? 'ERR_FILE_NOT_FOUND' : reason
}

export function projectPath(url: string): string | undefined {
  const parsed = parseUrl(url)
  const at = parsed && opened.get(parsed.hostname)
  const file = at && fileAt(at.root, parsed.pathname)
  return file && readable(file, at.scope) ? join(at.root, file.asked) : undefined
}

function fileAt(root: string, pathname: string): FilePaths | undefined {
  try {
    const path = join(root, decodeURIComponent(pathname))
    if (!insideRoot(path, root)) return undefined
    return { asked: relative(root, path), real: relative(canonicalPath(root), canonicalPath(path)) }
  } catch {
    return undefined
  }
}

function hostOf(sessionId: string): string {
  return createHash('sha256').update(sessionId).digest('hex').slice(0, 32)
}

function inRoot(root: string, url: string): string {
  const base = folderUrl(root)
  if (url.startsWith(base)) return url.slice(base.length)
  const { search, hash } = new URL(url)
  const real = pathToFileURL(canonicalPath(fileURLToPath(url))).href
  return real.slice(folderUrl(canonicalPath(root)).length) + search + hash
}

function folderUrl(path: string): string {
  return pathToFileURL(join(path, '/')).href
}
