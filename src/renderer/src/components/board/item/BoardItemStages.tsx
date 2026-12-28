// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Board, BoardItem } from '@shared/protocol'
import { useT } from '../../../i18n'
import { boardStageRows } from './board-item-stages'
import { BoardItemStageRow } from './BoardItemStageRow'

export function BoardItemStages({ board, item, now }: { board: Board; item: BoardItem; now: number }) {
  const t = useT()
  return (
    <section>
      <h3 className="bdi-sh">{t('board-item.stages.title')}</h3>
      <ol className="bdi-line">
        {boardStageRows(board, item).map((row) => (
          <BoardItemStageRow key={row.stage.id} board={board} item={item} row={row} now={now} />
        ))}
      </ol>
    </section>
  )
}
