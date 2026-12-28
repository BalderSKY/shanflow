// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useRef } from 'react'
import type { Session, SessionMapPlacement } from '@shared/protocol'
import { TEST_IDS } from '../../testids'
import { useT } from '../../i18n'
import { MapBar } from './MapBar'
import { MapBoxMenu } from './MapBoxMenu'
import { MapCanvas } from './MapCanvas'
import { MapEmpty } from './MapEmpty'
import { MapFoot } from './MapFoot'
import { MapKeys } from './MapKeys'
import { MapNotice } from './MapNotice'
import { MapPanel } from './MapPanel'
import { onMapKey } from './map-keys'
import { useSessionMap } from './map-store'
import { useMapEscape } from './useMapEscape'

export interface SessionMapBodyProps {
  projectId: string
  placement: SessionMapPlacement
  sessions: readonly Session[]
}

function useMapFeed({ projectId, placement, sessions }: SessionMapBodyProps): void {
  const openMap = useSessionMap((s) => s.openMap)
  const closeMap = useSessionMap((s) => s.closeMap)
  const setSessions = useSessionMap((s) => s.setSessions)
  useEffect(() => {
    void openMap(projectId, placement)
    return closeMap
  }, [projectId, placement, openMap, closeMap])
  useEffect(() => setSessions(sessions), [projectId, sessions, setSessions])
}

export function SessionMapBody(props: SessionMapBodyProps): React.JSX.Element {
  const t = useT()
  const root = useRef<HTMLElement>(null)
  const loaded = useSessionMap((s) => s.map !== null)
  const boxed = useSessionMap((s) => s.shown.boxes.length > 0)
  const menu = useSessionMap((s) => s.menu)
  useMapFeed(props)
  useMapEscape(root, props.placement)
  return (
    <section ref={root} className="smap" data-testid={TEST_IDS.sessionMapPanel} aria-label={t('session-map.title')} tabIndex={-1} onKeyDown={onMapKey}>
      {boxed && <MapBar />}
      <div className="smap-stage">
        <MapCanvas />
        {loaded && !boxed && <MapEmpty />}
        <MapPanel />
        <MapKeys />
        <MapNotice />
      </div>
      {boxed && <MapFoot />}
      {menu && <MapBoxMenu menu={menu} />}
    </section>
  )
}
