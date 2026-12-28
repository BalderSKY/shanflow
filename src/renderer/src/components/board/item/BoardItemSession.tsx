// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { BoardActor } from '@shared/protocol'
import { useT } from '../../../i18n'
import { ENGINE_MARK } from '../../icons'
import { boardSessionEngine, useBoard, useBoardHost, useLive } from '../board-host'

export function SessionMark({ sessionId }: { sessionId: string }) {
  const engine = useBoard((s) => boardSessionEngine(s, sessionId))
  const Mark = ENGINE_MARK[engine]
  return <Mark className="bd-eng" />
}

export function BoardItemSession({ session, part }: { session: Extract<BoardActor, { kind: 'session' }>; part?: string | undefined }) {
  const t = useT()
  const host = useBoardHost()
  const live = useLive(session)
  const there = useBoard((s) => s.sessions.some((x) => x.id === session.sessionId))
  if (!there) return <PlainName name={session.name} part={part} />
  return (
    <button
      className="bdi-sess"
      aria-label={part}
      data-tip={part ?? t('board-item.who.openSession', { name: session.name })}
      onClick={() => host.openSession(session.sessionId)}
    >
      <SessionMark sessionId={session.sessionId} />
      <span className="bdi-sessnm">{session.name}</span>
      {live !== 'idle' && <span className={`bd-live ${live}`} data-tip={t(live === 'run' ? 'board.card.running' : 'board.card.waitsOnYou')} />}
    </button>
  )
}

function PlainName({ name, part }: { name: string; part: string | undefined }) {
  if (!part) return <span>{name}</span>
  return (
    <span className="bdi-sessnm" role="note" aria-label={part} data-tip={part}>
      {name}
    </span>
  )
}

export function BoardItemWho({ who, part }: { who: BoardActor; part?: string | undefined }) {
  const t = useT()
  return who.kind === 'session' ? <BoardItemSession session={who} part={part} /> : <PlainName name={t('board.you')} part={part} />
}
