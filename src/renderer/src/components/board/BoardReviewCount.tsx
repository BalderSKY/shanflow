// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board } from '@shared/protocol'
import { boardItemsWaitingForUser } from '@shared/board/board-read'
import { useT } from '../../i18n'
import { NO_BOARD_FILTER, boardFilterCount, boardFilterHasText } from './board-filter'
import { useBoardFilter, useNarrowBoard } from './board-layout'
import { BoardGlyph } from './BoardGlyphs'

export function BoardReviewCount({ board }: { board: Board }) {
  const t = useT()
  const filter = useBoardFilter(board)
  const narrow = useNarrowBoard(board)
  const count = boardItemsWaitingForUser(board).length
  const showingAll = filter.status === 'waiting' && !filter.closed && boardFilterCount(filter) === 1 && !boardFilterHasText(filter)
  if (!count || showingAll) return null
  const name = `${t('board.filter.review')} · ${count}`
  return (
    <button className="bd-act bd-reviews" aria-label={name} data-tip={name} onClick={() => narrow({ ...NO_BOARD_FILTER, status: 'waiting' })}>
      <BoardGlyph kind="eye" />
      {count}
    </button>
  )
}
