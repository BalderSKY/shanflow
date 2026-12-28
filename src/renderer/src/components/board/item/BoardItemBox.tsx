// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import type { MessageKey } from '@shared/i18n'
import { boardStageName, boardStageRecord } from '@shared/board/board-read'
import { useT } from '../../../i18n'
import { cx } from '../../controls/Button'
import { boardCardMark } from '../board-cards'
import { useLive } from '../board-host'
import { BoardLongText } from '../BoardLongText'
import { BoardProse } from '../BoardProse'
import { BoardStatusMark } from '../marks/BoardStatusMark'
import { boardStatusKey } from '../useEntryWords'
import { boardItemNow, type BoardNow } from './board-item-facts'
import { boardNoteText } from './board-item-outputs'
import { BoardItemHold } from './BoardItemHold'
import { useActorName } from './BoardItemQuote'
import { BoardItemReply } from './BoardItemReply'
import { BoardItemReview } from './BoardItemReview'
import { BoardItemWho } from './BoardItemSession'

const BY: Record<BoardNow['is'], MessageKey> = {
  waiting: 'board-item.who.asked',
  in_review: 'board-item.who.reviews',
  blocked: 'board-item.who.blocked',
  on_hold: 'board-item.who.held',
  todo: 'board-item.who.assigned',
  in_progress: 'board-item.who.assigned'
}

function StageNotes({ item, stageName, all }: { item: BoardItem; stageName: string; all: boolean }) {
  const notes = boardStageRecord(item, item.stageId).outputs.flatMap((o) => (o.kind === 'text' ? [boardNoteText(o.text, stageName)] : []))
  if (!notes.length) return null
  return all ? <BoardLongText text={notes.join('\n\n')} /> : <BoardProse text={notes.at(-1)!} />
}

function BoxHead({ board, item, judged }: { board: Board; item: BoardItem; judged: boolean }) {
  const t = useT()
  const nameOf = useActorName()
  const running = useLive(item.holder) === 'run'
  const { is, who } = boardItemNow(board, item)
  return (
    <div className="dc-head">
      <span className={cx('bdi-w', judged ? 'ink-waiting' : !item.closed && is === 'blocked' && 'ink-blocked')}>
        <BoardStatusMark {...boardCardMark(board, item, running)} />
        {t(boardStatusKey(board, item))}
      </span>
      {who && !item.closed && <BoardItemWho who={who} part={t(BY[is], { who: nameOf(who) })} />}
    </div>
  )
}

export function BoardItemBox({ board, item }: { board: Board; item: BoardItem }) {
  const { closed, hold } = item
  const { is, why } = boardItemNow(board, item)
  const judged = !closed && is === 'waiting'
  const reason = closed ? closed.reason : why
  return (
    <section className="dc bdi-box">
      <BoxHead board={board} item={item} judged={judged} />
      {reason && <BoardProse text={reason} />}
      {!reason && !closed && !hold && <StageNotes item={item} stageName={boardStageName(board, item.stageId)} all={judged || is === 'in_review'} />}
      {hold && !closed && <BoardItemHold item={item} was={boardItemNow(board, { ...item, hold: undefined }).is} />}
      <BoardItemReview board={board} item={item} />
      {!closed && <BoardItemReply item={item} />}
    </section>
  )
}
