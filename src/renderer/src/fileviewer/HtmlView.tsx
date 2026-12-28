// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect } from 'react'
import type { FileContent } from '@shared/protocol'
import type { LineRange } from './fileFind'
import { trace } from '../components/lib/trace'
import { CodeView } from './CodeView'
import { HtmlPage } from './HtmlPage'
import type { GitLines } from './gitMarks'

const log = trace('fileviewer')

export function HtmlView({
  content,
  preview,
  wrap,
  scrollRef,
  find,
  onBrowse,
  git
}: {
  content: FileContent
  preview: boolean
  wrap?: boolean | undefined
  scrollRef: React.RefObject<HTMLElement | null>
  find?: { byLine: Map<number, LineRange[]>; activeLine: number | undefined } | undefined
  onBrowse?: ((path: string) => void) | undefined
  git?: GitLines | undefined
}): React.JSX.Element {
  useEffect(() => {
    log('html-render', { mode: preview ? 'preview' : 'code' })
  }, [preview])

  if (preview) return <HtmlPage content={content} onBrowse={onBrowse} />
  return (
    <CodeView
      content={content}
      wrap={wrap}
      scrollRef={scrollRef}
      matchesByLine={find?.byLine}
      focusLine={find?.activeLine}
      git={git}
    />
  )
}
