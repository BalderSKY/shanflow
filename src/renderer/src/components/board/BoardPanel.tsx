// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect } from 'react'
import type { InAppPlacement } from '@shared/protocol'
import { useStore } from '../../store'
import { boardProjectId } from '../../store/slices/board-surface'
import { toolInWindow } from '../../store/tool-scope'
import { useT } from '../../i18n'
import { PlacementShell } from '../lib/placement/PlacementShell'
import { toolListWidth } from '../lib/placement/widths'
import { TEST_IDS } from '../../testids'
import { BOARD_MODES } from './board-modes'
import { BoardRoot } from './BoardBody'
import { BoardActions, BoardTitle } from './BoardHead'
import { BoardHostProvider } from './board-host'
import { BoardLayoutProvider } from './board-layout'
import { useMainBoardHost } from './main-board-host'
import { useBoardFrame } from './useBoardFrame'

export interface BoardPanelProps {
  placement: InAppPlacement
}

export function BoardPanel({ placement }: BoardPanelProps) {
  const held = useStore((s) => toolInWindow(s, 'board'))
  return held ? null : <BoardPanelShown placement={placement} />
}

function BoardPanelShown({ placement }: BoardPanelProps) {
  const t = useT()
  const projectId = useStore(boardProjectId)
  const host = useMainBoardHost(projectId)
  const board = useStore((s) => (projectId ? s.boards[projectId] : undefined)) ?? null
  const placeBoard = useStore((s) => s.placeBoard)
  const closeBoard = useStore((s) => s.closeBoard)
  const loadBoard = useStore((s) => s.loadBoard)
  const frame = useBoardFrame(host, board, toolListWidth('board'), placement === 'full')
  useEffect(() => {
    if (projectId) void loadBoard(projectId)
  }, [projectId, loadBoard])

  return (
    <BoardHostProvider value={host}>
      <BoardLayoutProvider value={frame.layout}>
        <PlacementShell
          className={frame.layout.wide ? 'board-panel wide' : 'board-panel'}
          placement={placement}
          allowedModes={BOARD_MODES}
          onPlacement={placeBoard}
          widthTool="board"
          floatOpening="540px"
          draggable
          resizable
          label={t('board.title')}
          title={<BoardTitle board={board} />}
          actions={<BoardActions board={board} />}
          lead={frame.lead}
          closeInDock
          onClose={closeBoard}
          closeTitle={t('board.close')}
        >
          <div className="bd-host" data-testid={TEST_IDS.boardPanel}>
            <BoardRoot board={board} frame={frame} />
          </div>
        </PlacementShell>
      </BoardLayoutProvider>
    </BoardHostProvider>
  )
}
