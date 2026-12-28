// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { BoardStage } from '@shared/protocol'
import { useT } from '../../i18n'
import { BoardGlyph } from './BoardGlyphs'

export function BoardGate({ stage: { reviewer } }: { stage: BoardStage }) {
  const t = useT()
  const said = t('board.stage.review', { who: reviewer.kind === 'user' ? t('board.you') : reviewer.name })
  return (
    <span className="bd-gate" role="img" aria-label={said} data-tip={said}>
      <BoardGlyph kind="shieldCheck" />
    </span>
  )
}
