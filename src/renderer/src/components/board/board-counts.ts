// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board } from '@shared/protocol'
import { boardItemWaitsForUser, boardShownStatus } from '@shared/board/board-read'
import { boardClosedMatching, boardOpenMatching, type BoardFilter, type BoardStatusFilter } from './board-filter'

export type BoardView = 'open' | BoardStatusFilter | 'closed'

export function boardStatusCounts(board: Board, f: BoardFilter): Record<BoardView, number> {
  const items = boardOpenMatching(board, { ...f, status: null })
  const count = (status: 'blocked' | 'on_hold'): number => items.filter((i) => boardShownStatus(i) === status).length
  return {
    open: items.length,
    waiting: items.filter((i) => boardItemWaitsForUser(board, i)).length,
    blocked: count('blocked'),
    on_hold: count('on_hold'),
    closed: boardClosedMatching(board, f).length
  }
}
