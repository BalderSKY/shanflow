// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem, BoardTopic } from '@shared/protocol'
import { boardTopicById } from '@shared/board/board-read'
import { boardStageGroups, type BoardStageGroup } from './board-cards'
import { boardFilterOn, boardOpenMatching, type BoardFilter } from './board-filter'

export interface BoardRow {
  readonly topic: BoardTopic | null
  readonly groups: BoardStageGroup[]
  readonly size: number
  readonly folded: boolean
}

export interface BoardShown {
  readonly topic: BoardTopic | undefined
  readonly items: BoardItem[]
  readonly stages: BoardStageGroup[]
  readonly rows: BoardRow[]
  readonly banded: boolean
  readonly filtered: boolean
}

export function boardShown(board: Board, filter: BoardFilter): BoardShown {
  const items = boardOpenMatching(board, filter)
  const filtered = boardFilterOn(filter)
  const topic = boardTopicById(board, filter.topicId)
  const groups = (its: readonly BoardItem[]): BoardStageGroup[] =>
    boardStageGroups(board, its).filter(({ stage }) => !filter.stageId || stage.id === filter.stageId)
  const rowOf = (of: BoardTopic | null, its: readonly BoardItem[], folded = false): BoardRow => ({ topic: of, groups: groups(its), size: its.length, folded })
  const shown = { topic, items, stages: groups(items), filtered }
  if (filter.topicId !== null || !board.topics.length) return { ...shown, banded: false, rows: [rowOf(topic ?? null, items)] }
  const saved = filtered ? [] : (board.foldedRows ?? [])
  const rows = [...board.topics, null].map((of) => rowOf(of, items.filter((i) => i.topicId === of?.id), saved.includes(of?.id ?? null)))
  return { ...shown, banded: true, rows: rows.filter((row) => row.size > 0) }
}
