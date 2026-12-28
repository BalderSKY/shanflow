// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardActor, BoardItem } from '@shared/protocol'
import {
  boardClosedItems,
  boardItemByNumber,
  boardItemState,
  boardOpenItems,
  boardStageById,
  boardTopicById
} from '@shared/board/board-read'
import { hasWords } from '@shared/fold'

export const BOARD_STATUS_FILTERS = ['waiting', 'blocked', 'on_hold'] as const

export type BoardStatusFilter = (typeof BOARD_STATUS_FILTERS)[number]

export const NO_TOPIC = 'no-topic'

export interface BoardFilter {
  readonly status: BoardStatusFilter | null
  readonly typeId: string | null
  readonly topicId: string | null
  readonly stageId: string | null
  readonly holder: string | null
  readonly query: string
  readonly closed: boolean
}

export const NO_BOARD_FILTER: BoardFilter = {
  status: null,
  typeId: null,
  topicId: null,
  stageId: null,
  holder: null,
  query: '',
  closed: false
}

export const BOARD_USER_KEY = 'user'

export const boardHolderKey = (actor: BoardActor): string => (actor.kind === 'user' ? BOARD_USER_KEY : actor.sessionId)

export const boardFilterWith = (f: BoardFilter, patch: Partial<BoardFilter>): BoardFilter => ({
  ...f,
  ...patch,
  ...(patch.status !== undefined && { closed: patch.closed ?? false })
})

export function boardFilterNow(board: Board, f: BoardFilter): BoardFilter {
  const topicGone = f.topicId !== null && f.topicId !== NO_TOPIC && !boardTopicById(board, f.topicId)
  const stageGone = f.stageId !== null && !boardStageById(board, f.stageId)
  if (!topicGone && !stageGone) return f
  return { ...f, ...(topicGone && { topicId: null }), ...(stageGone && { stageId: null }) }
}

export const boardPickedStage = (f: BoardFilter): string | null => (f.closed ? null : f.stageId)

export const boardFilterCount = (f: BoardFilter): number =>
  [f.status === 'waiting', f.typeId, f.topicId, boardPickedStage(f), f.holder].filter(Boolean).length

export const boardFilterHasText = (f: BoardFilter): boolean => f.query.trim() !== ''

export const boardFilterOn = (f: BoardFilter): boolean => boardFilterHasText(f) || !!f.status || boardFilterCount(f) > 0

function matching(items: readonly BoardItem[], f: BoardFilter): BoardItem[] {
  return items.filter(
    (item) =>
      (!f.typeId || item.typeId === f.typeId) &&
      (!f.stageId || item.stageId === f.stageId) &&
      (!f.topicId || (item.topicId ?? NO_TOPIC) === f.topicId) &&
      (!f.holder || (!!item.holder && boardHolderKey(item.holder) === f.holder)) &&
      hasWords(`#${item.number} ${item.title}`, f.query)
  )
}

export const boardOpenMatching = (board: Board, f: BoardFilter): BoardItem[] =>
  matching(boardOpenItems(board), f).filter((item) => !f.status || boardItemState(board, item) === f.status)

export const boardClosedMatching = (board: Board, f: BoardFilter): BoardItem[] => matching(boardClosedItems(board), { ...f, stageId: null })

export const boardItemsShown = (board: Board, f: BoardFilter): BoardItem[] => (f.closed ? boardClosedMatching : boardOpenMatching)(board, f)

export const boardWouldShow = (board: Board, f: BoardFilter, pick: Partial<BoardFilter>): number => boardItemsShown(board, { ...f, ...pick }).length

const shows = (board: Board, f: BoardFilter, itemNumber: number): boolean => boardItemsShown(board, f).some((i) => i.number === itemNumber)

export function boardFilterShowing(board: Board, f: BoardFilter, itemNumber: number): BoardFilter {
  if (shows(board, boardFilterNow(board, f), itemNumber)) return f
  return { ...NO_BOARD_FILTER, closed: !!boardItemByNumber(board, itemNumber)?.closed }
}

export function boardHolders(board: Board): BoardActor[] {
  const byKey = new Map<string, BoardActor>()
  for (const item of boardOpenItems(board)) if (item.holder) byKey.set(boardHolderKey(item.holder), item.holder)
  return [...byKey.values()]
}
