// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem, BoardListView, BoardStage, BoardTopic } from '@shared/protocol'
import { BOARD_LIST_VIEW } from '@shared/board/board-defaults'
import { boardOpenItems } from '@shared/board/board-read'
import { boardStageGroups } from './board-cards'
import { NO_TOPIC, boardClosedMatching, boardFilterNow, boardFilterOn, boardOpenMatching, type BoardFilter } from './board-filter'
import type { BoardPlace } from './board-moves'

const STARTS_OPEN_UP_TO = 20

export interface BoardGroup {
  readonly key: string
  readonly topic?: BoardTopic | null
  readonly stage?: BoardStage
  readonly gives: Partial<BoardPlace>
  readonly items: BoardItem[]
  readonly open: boolean
}

export interface BoardTree {
  readonly by: BoardListView['by']
  readonly headed: boolean
  readonly foldable: boolean
  readonly groups: BoardGroup[]
}

export const boardListBy = (board: Board): BoardListView['by'] => (board.topics.length ? (board.list ?? BOARD_LIST_VIEW).by : 'stages')

export const boardStartsOpen = (board: Board): boolean => boardOpenItems(board).length <= STARTS_OPEN_UP_TO

export function boardTree(board: Board, filter: BoardFilter, startsOpen = boardStartsOpen(board)): BoardTree {
  const by = boardListBy(board)
  const { heads } = board.list ?? BOARD_LIST_VIEW
  const foldable = !boardFilterOn(filter)
  const isOpen = (key: string): boolean => !foldable || (heads[key] ?? startsOpen)
  const stages = (items: BoardItem[]) => boardStageGroups(board, items)
  const items = boardOpenMatching(board, filter)
  if (by === 'stages') {
    const groups = stages(items)
      .filter(({ stage }) => !filter.stageId || stage.id === filter.stageId)
      .map(({ stage, items: its }) => ({ key: stage.id, stage, gives: { stageId: stage.id }, items: its, open: isOpen(stage.id) }))
    return { by, foldable, headed: !filter.stageId, groups }
  }
  const groups = [...board.topics, null].map((topic) => {
    const key = topic?.id ?? NO_TOPIC
    const its = stages(items.filter((i) => i.topicId === topic?.id)).flatMap((g) => g.items)
    return { key, topic, gives: { topicId: topic?.id ?? null }, items: its, open: isOpen(key) }
  })
  return { by, foldable, headed: !filter.topicId, groups: groups.filter((g) => g.items.length > 0) }
}

export const boardListOrder = (board: Board, filter: BoardFilter): BoardItem[] =>
  filter.closed ? boardClosedMatching(board, filter) : boardTree(board, filter).groups.flatMap((g) => g.items)

export function boardItemBeside(board: Board, f: BoardFilter, itemNumber: number): number {
  const items = boardListOrder(board, boardFilterNow(board, f))
  return items.some((i) => i.number === itemNumber) ? itemNumber : (items[0]?.number ?? itemNumber)
}
