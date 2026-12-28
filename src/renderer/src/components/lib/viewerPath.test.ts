// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { describe, expect, it } from 'vitest'
import { resolveViewerPath } from './viewerPath'

describe('resolveViewerPath on Windows projects', () => {
  const root = 'D:\\Demo'

  it.each([
    ['a markdown link with a leading slash', '/D:/Demo/sample.txt'],
    ['a drive path with forward slashes', 'D:/Demo/sample.txt'],
    ['a path with spaces', '/D:/Demo/my file.txt']
  ])('normalizes %s to a native Windows path', (_, path) => {
    expect(resolveViewerPath(root, path)).toBe(path.replace(/^\//, '').replace(/\//g, '\\'))
  })

  it('keeps an already native Windows path unchanged', () => {
    expect(resolveViewerPath(root, 'D:\\Demo\\sample.txt')).toBe('D:\\Demo\\sample.txt')
  })

  it('still resolves a relative path inside the project', () => {
    expect(resolveViewerPath(root, 'folder/sample.txt')).toBe('D:\\Demo\\folder\\sample.txt')
  })

  it('does not rewrite POSIX paths for a POSIX project', () => {
    expect(resolveViewerPath('/home/me/demo', '/home/me/demo/sample.txt')).toBe('/home/me/demo/sample.txt')
  })
})