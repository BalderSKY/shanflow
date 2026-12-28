// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect } from 'react'
import type { ToolScope } from '@shared/protocol'
import { MapHeadActions, MapTitle } from '../../components/session-map/MapHead'
import { MapHostProvider, type MapHost } from '../../components/session-map/map-host'
import { SessionMapBody } from '../../components/session-map/SessionMapBody'
import { useT } from '../../i18n'
import { ToolWindowFrame } from '../ToolWindowFrame'
import { useToolFindKey } from '../toolKeys'
import { useToolPush } from '../toolPush'
import { applySessionMapPush, rereadSessionsOnFocus, useSessionMapWindow } from './sessionMapWindowState'

const WINDOW_HOST: MapHost = {
  openSession: (sessionId) => void window.api.toMainWindow({ kind: 'open-session', sessionId }).catch(() => {}),
  close: null,
  covered: () => false
}

export function SessionMapWindowApp({ scope }: { scope: ToolScope | null }): React.JSX.Element {
  const t = useT()
  useToolPush(applySessionMapPush)
  const projectId = useSessionMapWindow((s) => s.projectId)
  const projectName = useSessionMapWindow((s) => s.projectName)
  const sessions = useSessionMapWindow((s) => s.sessions)
  useToolFindKey()
  useEffect(rereadSessionsOnFocus, [])
  useEffect(() => {
    document.title = projectName ? t('session-map.windowTitle', { project: projectName }) : t('session-map.title')
  }, [t, projectName])
  return (
    <MapHostProvider value={WINDOW_HOST}>
      <ToolWindowFrame tool="sessionMap" scope={scope} offered={['float', 'dock', 'full']} title={<MapTitle />} actions={<MapHeadActions />}>
        {projectId && <SessionMapBody projectId={projectId} placement="window" sessions={sessions} />}
      </ToolWindowFrame>
    </MapHostProvider>
  )
}
