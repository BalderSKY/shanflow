// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import type { MessageKey } from '@shared/i18n'
import { boardItemState, boardStageName, boardTopicOf, boardTypeOf } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { boardItemWhy } from './board-cards'

export const boardStatusKey = (board: Board, item: BoardItem): MessageKey =>
  `board.status.${item.closed ? item.closed.kind : boardItemState(board, item)}`

export function useEntryWords(): (board: Board, item: BoardItem) => string {
  const t = useT()
  return (board, item) => {
    const why = boardItemWhy(item)
    const place = [
      `#${item.number}`,
      boardTypeOf(board, item)?.name,
      boardTopicOf(board, item)?.name,
      boardStageName(board, item.stageId),
      t(boardStatusKey(board, item))
    ]
    const who = item.holder && (item.holder.kind === 'user' ? t('board.you') : item.holder.name)
    const reason = why && (why.sentBack ? t('board.card.sentBack', { comment: why.words }) : why.words)
    return [item.title, place.filter(Boolean).join(' · '), who, reason].filter(Boolean).join('\n')
  }
}
