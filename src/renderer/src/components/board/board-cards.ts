// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem, BoardStage } from '@shared/protocol'
import { boardItemState, boardShownStatus, boardStageRecord, boardTypeOf } from '@shared/board/board-read'
import { boardItemMark, type BoardMark } from './marks/board-mark'

export type BoardShape = 'list' | 'columns'

export interface BoardStageGroup {
  readonly stage: BoardStage
  readonly items: BoardItem[]
}

export function boardStageGroups(board: Board, items: readonly BoardItem[]): BoardStageGroup[] {
  return board.stages.map((stage) => ({ stage, items: items.filter((i) => !i.closed && i.stageId === stage.id) }))
}

export interface BoardCardMark {
  readonly mark: BoardMark
  readonly live: boolean
}

export const boardCardMark = (board: Board, item: BoardItem, holderRunning: boolean): BoardCardMark => ({
  mark: boardItemMark(board, item),
  live: holderRunning && !item.closed && boardShownStatus(item) === 'in_progress'
})

export function boardCardWord(board: Board, item: BoardItem): 'waiting' | 'in_review' | 'on_hold' | null {
  const state = boardItemState(board, item)
  return !item.closed && (state === 'waiting' || state === 'in_review' || state === 'on_hold') ? state : null
}

export interface BoardItemWhy {
  readonly words: string
  readonly sentBack?: boolean
}

export function boardItemWhy(item: BoardItem): BoardItemWhy | null {
  const { closed, hold, status } = item
  const reason = closed ? closed.reason : hold ? hold.reason : item.blockedReason
  if (reason) return { words: reason }
  if (closed || hold || status === 'blocked' || status === 'in_review') return null
  const sent = boardStageRecord(item, item.stageId).sentBack.at(-1)
  return sent ? { words: sent.comment, sentBack: true } : null
}

export const BOARD_BUG_TYPE = 'bug'

export interface BoardTypeTag {
  readonly kind: 'bug' | 'named'
  readonly name: string
}

export function boardTypeTag(board: Board, item: BoardItem): BoardTypeTag | null {
  if (item.typeId === board.types[0]?.id) return null
  return { kind: item.typeId === BOARD_BUG_TYPE ? 'bug' : 'named', name: boardTypeOf(board, item)?.name ?? item.typeId }
}
