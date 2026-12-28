// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { net, type CustomScheme } from 'electron'
import { open } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { PROJECT_SCHEME, projectPath } from '../project-url'

const HEAD_BYTES = 1024

export const projectScheme: CustomScheme = {
  scheme: PROJECT_SCHEME,
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true }
}

export async function serveProjectFile(request: Request): Promise<Response> {
  const path = projectPath(request.url)
  if (path === undefined) return Response.error()
  try {
    const file = await net.fetch(pathToFileURL(path).href, { headers: request.headers })
    const headers = new Headers(file.headers)
    headers.set('cache-control', 'no-cache')
    const type = headers.get('content-type') ?? ''
    if (type.startsWith('text/') && !(await namesCharset(path))) headers.set('content-type', `${type}; charset=utf-8`)
    return new Response(file.body, { status: file.status, headers })
  } catch {
    return Response.error()
  }
}

async function namesCharset(path: string): Promise<boolean> {
  const file = await open(path)
  try {
    const { buffer, bytesRead } = await file.read(Buffer.alloc(HEAD_BYTES), 0, HEAD_BYTES, 0)
    return /charset=/i.test(buffer.toString('latin1', 0, bytesRead))
  } finally {
    await file.close()
  }
}
