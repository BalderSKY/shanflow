// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useT } from '../../i18n'
import type { Board, BoardItem, BoardRefusalReason } from '@shared/protocol'
import type { MessageKey } from '@shared/i18n'
import { boardStageName, boardTopicById } from '@shared/board/board-read'
import type { BoardRowDrop } from './board-moves'
import type { BoardDragOver } from './useBoardDrag'

const REFUSED: Partial<Record<BoardRefusalReason, MessageKey>> = { one_stage_at_a_time: 'board.drop.oneStage', on_hold: 'board.drop.onHold' }

export function useDropWords(): (board: Board, item: BoardItem, over: BoardDragOver, drop: BoardRowDrop) => string {
  const t = useT()
  return (board, item, over, { stage, topic }) => {
    if (stage.kind === 'refused') return t(REFUSED[stage.reason] ?? 'board.drop.refused')
    if (stage.kind === 'reorder' && !topic) return ''
    const [from, to] = [boardStageName(board, item.stageId), boardStageName(board, over.stageId)]
    const forward = `${t(stage.kind === 'approves' ? 'board.drop.approve' : 'board.drop.finish', { stage: from })} → ${to}`
    const does = stage.kind === 'reorder' ? to : stage.kind === 'move' && stage.back ? t('board.drop.backTo', { stage: to }) : forward
    const ontoHead = over.index === null
    if (!board.topics.length || (ontoHead && !topic)) return does
    const topicId = over.topicId === undefined ? item.topicId : over.topicId
    const name = boardTopicById(board, topicId)?.name ?? t('board.topic.none')
    return ontoHead ? name : `${name} · ${does}`
  }
}
