// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useBoard, useBoardHost } from './board-host'
import { useT } from '../../i18n'
import { Button } from '../controls'
import { BoardGlyph } from './BoardGlyphs'

export function BoardOff() {
  const t = useT()
  const actOnBoard = useBoard((s) => s.actOnBoard)
  const host = useBoardHost()
  const project = useBoard(() => host.projectName())
  return (
    <div className="bd-empty">
      <BoardGlyph kind="board" />
      <b>{t('board.off.head', { project })}</b>
      <p>{t('board.off.line')}</p>
      <Button variant="primary" onClick={() => void actOnBoard({ op: 'switch', on: true })}>
        {t('board.off.turnOn')}
      </Button>
    </div>
  )
}
