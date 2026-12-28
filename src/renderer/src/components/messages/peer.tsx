// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Session } from '@shared/protocol'
import { useStore } from '../../store'
import { sessionById } from '../../store/session-index'
import { useT } from '../../i18n'

export interface Peer {
  session: Session | undefined
  name: string
  project: string | undefined
}

export function usePeer(sessionId: string, peerId: string): Peer {
  const t = useT()
  const session = useStore((s) => sessionById(s.sessions, peerId))
  const ownProject = useStore((s) => sessionById(s.sessions, sessionId)?.projectId)
  const project = useStore((s) => (session && session.projectId !== ownProject ? s.projects.find((p) => p.id === session.projectId)?.name : undefined))
  const last = useStore((s) => s.conversations[sessionId]?.find((c) => c.peerId === peerId))
  const lastKnown = last && !last.lastMine ? last.lastFromTitle : t('chrome.messages.unknown')
  return { session, name: session?.title ?? lastKnown, project }
}

export function PeerName({ peer }: { peer: Peer }): React.JSX.Element {
  return (
    <>
      <span className="pmsg-name">{peer.name}</span>
      {peer.project && <span className="pmsg-proj">{peer.project}</span>}
    </>
  )
}
