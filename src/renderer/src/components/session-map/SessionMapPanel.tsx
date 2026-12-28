// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { InAppPlacement } from '@shared/protocol'
import { useStore } from '../../store'
import { boardProjectId } from '../../store/slices/board-surface'
import { toolInWindow } from '../../store/tool-scope'
import { useT } from '../../i18n'
import { PlacementShell } from '../lib/placement/PlacementShell'
import { MapHeadActions, MapTitle } from './MapHead'
import { SessionMapBody } from './SessionMapBody'
import { MapHostProvider } from './map-host'
import { MAIN_MAP_HOST } from './main-map-host'
import { SESSION_MAP_FLOAT, SESSION_MAP_MODES } from './session-map-modes'

export function SessionMapPanel({ placement }: { placement: InAppPlacement }) {
  const held = useStore((s) => toolInWindow(s, 'sessionMap'))
  return held ? null : <SessionMapPanelShown placement={placement} />
}

function SessionMapPanelShown({ placement }: { placement: InAppPlacement }) {
  const t = useT()
  const projectId = useStore(boardProjectId)
  const sessions = useStore((s) => s.sessions)
  const placeSessionMap = useStore((s) => s.placeSessionMap)
  const closeSessionMap = useStore((s) => s.closeSessionMap)
  return (
    <MapHostProvider value={MAIN_MAP_HOST}>
      <PlacementShell
        className="smap-shell"
        placement={placement}
        allowedModes={SESSION_MAP_MODES}
        onPlacement={placeSessionMap}
        widthTool="sessionMap"
        floatOpening={SESSION_MAP_FLOAT}
        draggable
        resizable
        label={t('session-map.title')}
        title={<MapTitle />}
        actions={<MapHeadActions />}
        closeInDock
        onClose={closeSessionMap}
        closeTitle={t('session-map.close')}
      >
        {projectId && <SessionMapBody projectId={projectId} placement={placement} sessions={sessions} />}
      </PlacementShell>
    </MapHostProvider>
  )
}
