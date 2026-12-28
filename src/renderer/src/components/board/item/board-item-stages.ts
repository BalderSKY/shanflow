// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardActor, BoardImage, BoardItem, BoardStage, BoardStageRecord } from '@shared/protocol'
import { boardReviewOn, boardStageIndex, boardStageRecord, boardStagesForItem, boardStagesShown } from '@shared/board/board-read'

export type BoardStageRowState = 'done' | 'current' | 'skipped' | 'later'

export interface BoardStageRow {
  stage: BoardStage
  state: BoardStageRowState
  record: BoardStageRecord
  review: boolean
  switchable: boolean
}

function stageState(board: Board, item: BoardItem, stage: BoardStage): BoardStageRowState {
  if (boardStageRecord(item, stage.id).skipped) return 'skipped'
  if (item.closed?.kind === 'done') return 'done'
  const at = boardStageIndex(board, stage.id)
  const current = boardStageIndex(board, item.stageId)
  if (at < current) return 'done'
  return at === current ? 'current' : 'later'
}

export function boardStageRows(board: Board, item: BoardItem): BoardStageRow[] {
  const settled = !!item.closed || !!item.hold || item.status === 'in_review'
  const used = boardStagesForItem(board, item)
  return boardStagesShown(board, item).map((stage) => {
    const state = stageState(board, item, stage)
    const reviewable = used.includes(stage) && state !== 'skipped'
    return {
      stage,
      state,
      record: boardStageRecord(item, stage.id),
      review: reviewable && boardReviewOn(board, item, stage.id),
      switchable: reviewable && state !== 'done' && !settled
    }
  })
}

export interface BoardStageQuote {
  did: 'sentBack' | 'replied'
  by: BoardActor
  at: number
  words: string
  images: BoardImage[]
}

export function boardStageQuotes({ sentBack, replies = [] }: BoardStageRecord): BoardStageQuote[] {
  const quotes: BoardStageQuote[] = [
    ...sentBack.map(({ by, at, comment, images = [] }) => ({ did: 'sentBack' as const, by, at, words: comment, images })),
    ...replies.map(({ by, at, text, images = [] }) => ({ did: 'replied' as const, by, at, words: text, images }))
  ]
  return quotes.sort((a, b) => a.at - b.at)
}
