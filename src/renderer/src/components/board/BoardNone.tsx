// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board } from '@shared/protocol'
import { boardTopicById, boardTopicCount } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { Button } from '../controls'
import { NO_BOARD_FILTER, boardFilterOn } from './board-filter'
import { useBoardFilter, useNarrowBoard } from './board-layout'
import { BoardGlyph } from './BoardGlyphs'

export function BoardEmpty() {
  const t = useT()
  return (
    <div className="bd-empty">
      <BoardGlyph kind="board" />
      <b>{t('board.empty.none')}</b>
      <p>{t('board.empty.ask')}</p>
    </div>
  )
}

export function BoardNone({ board }: { board: Board }) {
  const t = useT()
  const filter = useBoardFilter(board)
  const narrow = useNarrowBoard(board)
  const topic = boardTopicById(board, filter.topicId)
  const bareTopic = topic && !boardTopicCount(board, topic.id).total
  const on = boardFilterOn(filter)
  return (
    <div className="bd-empty" role="status">
      <span>{t(bareTopic ? 'board.empty.none' : on ? 'board.filter.noMatches' : 'board.done.none')}</span>
      {on && <Button onClick={() => narrow(NO_BOARD_FILTER)}>{t('board.filter.showAll')}</Button>}
    </div>
  )
}
