// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board } from '@shared/protocol'
import { useT } from '../../i18n'
import { NO_TOPIC } from './board-filter'
import { useBoardFilter, useNarrowBoard } from './board-layout'

export function BoardPicked({ board }: { board: Board }) {
  const t = useT()
  const { topicId } = useBoardFilter(board)
  const narrow = useNarrowBoard(board)
  if (topicId !== NO_TOPIC) return null
  return (
    <div className="bd-picked">
      <span className="nm">{t('board.topic.none')}</span>
      <button className="bd-act" onClick={() => narrow({ topicId: null })}>
        {t('board.filter.clear')}
      </button>
    </div>
  )
}
