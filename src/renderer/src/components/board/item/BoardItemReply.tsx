// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, useState } from 'react'
import type { BoardItem } from '@shared/protocol'
import { useT } from '../../../i18n'
import { Button } from '../../controls'
import { RailMenu, type MenuPos } from '../../sidebar/RailMenu'
import { formAt } from '../board-act'
import { BoardStatusChoices } from '../BoardCardMenu'
import { useBoard } from '../board-host'
import { boardReplyKey, useBoardItemDraft } from './board-item-draft'
import { BoardItemAsk } from './BoardItemAsk'

function ChangeStatus({ item }: { item: BoardItem }) {
  const t = useT()
  const ref = useRef<HTMLButtonElement>(null)
  const [pos, setPos] = useState<MenuPos | null>(null)
  const close = (): void => setPos(null)
  return (
    <div className="bdi-acts">
      <Button ref={ref} variant="default" aria-haspopup="menu" aria-expanded={pos !== null} onClick={(e) => setPos(pos ? null : formAt(e.currentTarget, e.detail === 0))}>
        {t('board-item.now.changeStatus')}
      </Button>
      {pos && (
        <RailMenu pos={pos} onClose={close} alsoInside={[ref]} className="ctx-menu bd-menu">
          <BoardStatusChoices item={item} pos={pos} onClose={close} />
        </RailMenu>
      )}
    </div>
  )
}

export function BoardItemReply({ item }: { item: BoardItem }) {
  const t = useT()
  const draftKey = boardReplyKey(item)
  const draft = useBoardItemDraft(draftKey)
  const to = item.status === 'blocked' ? item.blockedBy : draft?.seen.blockedBy
  const there = useBoard((s) => to?.kind === 'session' && s.sessions.some((x) => x.id === to.sessionId))
  if (item.hold && !draft) return null
  if (!there || to?.kind !== 'session') return item.status === 'blocked' ? <ChangeStatus item={item} /> : null
  const over = item.hold ? 'board-item.hold.cantSend' : item.status === 'blocked' ? undefined : 'board-item.reply.notBlocked'
  return (
    <BoardItemAsk
      item={item}
      draftKey={draftKey}
      open={t('board-item.reply.open')}
      openVariant="primary"
      ask={t('board-item.reply.field', { name: to.name })}
      send={t('board-item.reply.send')}
      over={over && t(over)}
      command={(text, seen) => ({ op: 'reply', itemNumber: item.number, text, to: seen.blockedBy!, reason: seen.blockedReason })}
    />
  )
}
