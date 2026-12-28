// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { InAppPlacement, SessionMapTarget } from '@shared/protocol'
import { sessionMapDocked, sessionMapOnScreen } from '../dock-visibility'
import { registerToolSlot } from '../tool-slot'
import { toolInWindow } from '../tool-scope'
import type { State } from '../types'
import { trace } from '../../components/lib/trace'
import type { PlacementMode } from '../../components/lib/placement/mode'
import { useSessionMap } from '../../components/session-map/map-store'
import { boardProjectId } from './board-surface'
import type { EventHandlers, Slice } from './kit'

const log = trace('store')
const api = window.api

export type SessionMapOverlay = 'float' | 'full'

export interface SessionMapSurfaceSlice {
  sessionMapAt: SessionMapOverlay | null
  setSessionMapAt(at: SessionMapOverlay | null): void
  toggleSessionMap(): void
  placeSessionMap(m: PlacementMode): void
  closeSessionMap(): void
  showSessionMap(target: SessionMapTarget): void
}

function showMapAt(s: State, at: InAppPlacement): void {
  if (at === 'dock') {
    s.setSessionMapAt(null)
    return s.revealFacet('sessionMap')
  }
  if (sessionMapDocked(s)) s.toggleDockCollapsed()
  s.showSide()
  s.setSessionMapAt(at)
}

function hideMap(s: State): void {
  s.setSessionMapAt(null)
  if (sessionMapDocked(s)) s.toggleDockCollapsed()
}

registerToolSlot('sessionMap', { show: showMapAt, hide: hideMap })

export const createSessionMapSurfaceSlice: Slice<SessionMapSurfaceSlice> = (set, get) => ({
  sessionMapAt: null,
  setSessionMapAt: (sessionMapAt) => {
    if (get().sessionMapAt !== sessionMapAt) set({ sessionMapAt })
  },
  toggleSessionMap: () => {
    const s = get()
    if (s.pressHeldTool('sessionMap')) return
    const onMap = sessionMapOnScreen({ ...s, sideHidden: false })
    if (onMap && s.sideHidden) return s.showSide()
    log('sessionMap.toggle', { action: onMap ? 'close' : 'open' })
    if (onMap) s.dismissTool('sessionMap')
    else s.summonTool('sessionMap')
  },
  placeSessionMap: (m) => {
    log('sessionMap.place', { to: m })
    if (m === 'window') void get().placeToolWindow('sessionMap')
    else get().summonTool('sessionMap', m === 'float' || m === 'full' ? m : 'dock')
  },
  closeSessionMap: () => {
    log('sessionMap.close')
    get().dismissTool('sessionMap')
  },
  showSessionMap: (target) => {
    const s = get()
    const projectId = boardProjectId(s)
    if (!projectId) return
    log('sessionMap.show', { kind: target.kind })
    if (toolInWindow(s, 'sessionMap')) return void api.openSessionMapInWindow(projectId, target)
    if (!sessionMapOnScreen(s)) s.summonTool('sessionMap')
    useSessionMap.getState().showTarget(projectId, target)
  }
})

export const sessionMapEvents: EventHandlers<'sessionMap.changed'> = {
  'sessionMap.changed': (_set, _get, e) => useSessionMap.getState().changed(e)
}
