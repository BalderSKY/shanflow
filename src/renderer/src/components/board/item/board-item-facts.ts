// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardActor, BoardItem } from '@shared/protocol'
import type { MessageKey } from '@shared/i18n'
import { boardItemReviewer, boardItemWaitsForUser, boardStageRecord, type BoardItemState } from '@shared/board/board-read'

export interface BoardNow {
  is: BoardItemState
  who: BoardActor | undefined
  why?: string | undefined
}

export function boardItemNow(board: Board, item: BoardItem): BoardNow {
  const { hold, status } = item
  if (hold) return { is: 'on_hold', who: hold.by, why: hold.reason }
  if (status === 'blocked') return { is: status, who: item.blockedBy ?? item.holder, why: item.blockedReason }
  if (status !== 'in_review') return { is: status, who: item.holder }
  if (!boardItemWaitsForUser(board, item)) return { is: status, who: boardItemReviewer(board, item) }
  return { is: 'waiting', who: boardStageRecord(item, item.stageId).finishedBy }
}

export const boardNowKey = (is: BoardNow['is']): MessageKey => `board.status.${is}`
