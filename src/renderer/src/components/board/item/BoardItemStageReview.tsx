// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { BoardItem } from '@shared/protocol'
import { useT } from '../../../i18n'
import { IconSwitch } from '../../controls'
import { useBoard } from '../board-host'
import { BoardGlyph } from '../BoardGlyphs'
import type { BoardStageRow } from './board-item-stages'
import { useActorName } from './BoardItemQuote'

export function BoardItemStageReview({ item, row: { stage, review } }: { item: BoardItem; row: BoardStageRow }) {
  const t = useT()
  const who = useActorName()(stage.reviewer)
  const actOnBoard = useBoard((s) => s.actOnBoard)
  return (
    <IconSwitch
      on={review}
      onChange={(on) => void actOnBoard({ op: 'set_review', itemNumber: item.number, stageId: stage.id, review: on })}
      ariaLabel={t('board-item.stage.reviewOf', { stage: stage.name })}
      tip={review ? t('board.stage.review', { who }) : t('board-item.stage.noReview')}
      className="bdi-shield"
    >
      <BoardGlyph kind={review ? 'shieldCheck' : 'shield'} />
    </IconSwitch>
  )
}
