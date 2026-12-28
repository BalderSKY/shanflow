// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useT } from '../../i18n'
import { cx } from '../controls/Button'
import { CameraDesk } from './canvas/camera-desk'
import { MapCarry } from './canvas/MapCarry'
import { MapDrawing } from './canvas/MapDrawing'
import { clearScene, useScene } from './canvas/scene'
import { useBoxKeys } from './canvas/useBoxKeys'
import { useCanvasPointer } from './canvas/useCanvasPointer'
import { useSidebarDrop } from './canvas/useSidebarDrop'
import { focusMap } from './map-focus'
import { mapState, useSessionMap } from './map-store'
import { useTitleMatches } from './title-matches'

function useCameraOf(desk: CameraDesk): { stage: React.RefObject<HTMLDivElement | null>; paper: React.RefObject<HTMLDivElement | null> } {
  const stage = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const placement = useSessionMap((s) => s.placement)
  const refits = useSessionMap((s) => s.refits)
  const spotlight = useSessionMap((s) => s.spotlight)
  const query = useSessionMap((s) => s.query)
  const found = useTitleMatches()
  const fitted = useRef(refits)
  useLayoutEffect(() => desk.attach(stage.current!, paper.current!), [desk, placement])
  useLayoutEffect(() => {
    mapState().setCanvas(desk)
    return () => mapState().setCanvas(null)
  }, [desk])
  useLayoutEffect(() => {
    if (fitted.current === refits) return
    fitted.current = refits
    desk.refit()
  }, [desk, refits])
  useLayoutEffect(() => desk.seek(found), [desk, query, found])
  useLayoutEffect(() => {
    if (!spotlight) return
    focusMap()
    desk.showThese(spotlight.sessionIds)
  }, [desk, spotlight])
  return { stage, paper }
}

export function MapCanvas() {
  const t = useT()
  const [desk] = useState(() => new CameraDesk())
  const { stage, paper } = useCameraOf(desk)
  const drawing = useSessionMap((s) => s.drawing !== null)
  const grabbing = useScene((s) => s.grabbing)
  const pointer = useCanvasPointer(desk)
  const keys = useBoxKeys(desk)
  const { over, ...drop } = useSidebarDrop(desk)
  useEffect(() => clearScene, [])
  return (
    <div
      ref={stage}
      className={cx('smap-canvas', drawing && 'drawing', grabbing && 'grabbing', over && 'over')}
      role="group"
      aria-label={t('session-map.canvas.label')}
      {...pointer}
      {...keys}
      {...drop}
    >
      <div ref={paper} className="smap-paper">
        <MapDrawing desk={desk} />
      </div>
      <MapCarry />
    </div>
  )
}
