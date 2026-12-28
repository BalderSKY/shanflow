// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState, type UIEvent } from 'react'
import type { SessionMapMessage } from '@shared/protocol'
import { useSessionMap } from '../map-store'

const api = window.api

const AT_ONCE = 20
const NEAR_END = 400

export interface PairMessagesRead {
  readonly messages: readonly SessionMapMessage[] | null
  onScroll(e: UIEvent<HTMLElement>): void
}

export function usePairMessages(a: string, b: string, any: boolean): PairMessagesRead {
  const projectId = useSessionMap((s) => s.projectId!)
  const [newest, setNewest] = useState<SessionMapMessage[] | null>(null)
  const [drawn, setDrawn] = useState(AT_ONCE)
  useEffect(() => {
    if (!any) return
    let live = true
    void api.sessionMapMessages(projectId, a, b).then((read) => live && setNewest(read.toReversed()))
    return () => {
      live = false
    }
  }, [projectId, a, b, any])
  return {
    messages: newest && newest.slice(0, drawn),
    onScroll: ({ currentTarget: el }) => {
      const near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END
      if (near && newest && drawn < newest.length) setDrawn(drawn + AT_ONCE)
    }
  }
}
