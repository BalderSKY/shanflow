// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapCallNote, SessionMapPlacement, SessionMapTarget, SessionMapView } from '@shared/protocol'
import { isOnMap } from '@shared/session-map/map-rules'
import { NOTHING_FILTERED, NOTHING_OPEN, type MapSlice } from './map-kit'
import { agentNotice } from './map-notices'
import { settled } from './map-facts'
import type { MapOpening, MapSession, MapUi } from './map-state'

const api = window.api

const SAVE_AFTER_MS = 300
const FITS_NO_WIDTH: SessionMapView = { x: 0, y: 0, zoom: 1, panelWidth: 0 }

const sameSessions = (a: readonly MapSession[], b: readonly MapSession[]): boolean =>
  a.length === b.length && a.every((x, i) => x.id === b[i]!.id && x.title === b[i]!.title && x.archived === b[i]!.archived && x.parentId === b[i]!.parentId)

const isSameCall = (p: SessionMapCallNote, q: SessionMapCallNote): boolean =>
  p.by === q.by && p.changes === q.changes && p.sessionIds.join() === q.sessionIds.join() && p.pairs.join() === q.pairs.join()

export const createMapOpening: MapSlice<MapOpening> = (set, get) => {
  let saving: ReturnType<typeof setTimeout> | undefined

  function saveNow(): void {
    if (!saving) return
    clearTimeout(saving)
    saving = undefined
    const { projectId, placement, views } = get()
    if (projectId) void api.sessionMapSaveView(projectId, placement, views[placement]!)
  }

  function show(target: SessionMapTarget): Partial<MapUi> {
    const { shown, projectId, lastCalls } = get()
    if (target.kind === 'pair') {
      const there = isOnMap(shown, target.a) && isOnMap(shown, target.b)
      return { ...NOTHING_FILTERED, selected: there ? { kind: 'pair', a: target.a, b: target.b } : null }
    }
    const { sessionIds, pairs } = target
    const last = lastCalls[projectId!]
    const spotlight = sessionIds.some((id) => isOnMap(shown, id)) ? { sessionIds, pairs } : null
    return { ...NOTHING_FILTERED, spotlight, notice: agentNotice(target, !!last && isSameCall(last, target)) }
  }

  function showWaiting(): void {
    const { waitingTarget, projectId, open, map } = get()
    if (!open || !map || waitingTarget?.projectId !== projectId) return
    set({ waitingTarget: null, ...show(waitingTarget!.target) })
    set(settled(get(), {}))
  }

  return {
    openMap: async (projectId, placement) => {
      saveNow()
      if (get().projectId !== projectId) set({ projectId, map: null, counts: null, sessions: [], views: {}, query: '' })
      set({ ...NOTHING_OPEN, open: true, placement })
      set(settled(get(), {}))
      const still = (): boolean => get().projectId === projectId
      const counting = api.sessionMapCounts(projectId)
      const { map, views } = await api.sessionMapOpen(projectId)
      if (!still()) return
      set({ ...settled(get(), { map }), views })
      showWaiting()
      const counts = await counting
      if (still()) set(settled(get(), { counts }))
    },
    closeMap: () => {
      saveNow()
      set({ ...NOTHING_OPEN, open: false })
      queueMicrotask(() => get().open || set({ query: '' }))
    },
    setSessions: (all) => {
      const { projectId, sessions: before } = get()
      const sessions = all.filter((x) => x.projectId === projectId)
      if (!sameSessions(before, sessions)) set(settled(get(), { sessions }))
    },
    changed: ({ projectId, map, call }) => {
      const { [projectId]: _, ...others } = get().lastCalls
      set({ lastCalls: call ? { ...others, [projectId]: call } : others })
      if (get().projectId !== projectId) return
      set({ ...settled(get(), { map }), ...(call && get().open ? { notice: agentNotice(call, true) } : {}) })
    },
    showTarget: (projectId, target) => {
      set({ waitingTarget: { projectId, target } })
      showWaiting()
    },
    setCanvas: (canvas) => set({ canvas }),
    setLook: (look) => {
      const now = get().look
      if (now.zoom !== look.zoom || now.hubWay !== look.hubWay) set({ look })
    },
    saveView: (view) => {
      const { views, placement } = get()
      set({ views: { ...views, [placement]: view } })
      clearTimeout(saving)
      saving = setTimeout(saveNow, SAVE_AFTER_MS)
    },
    forgetViews: () => {
      const { projectId, views } = get()
      clearTimeout(saving)
      saving = undefined
      set({ views: {} })
      for (const placement of Object.keys(views) as SessionMapPlacement[]) void api.sessionMapSaveView(projectId!, placement, FITS_NO_WIDTH)
    }
  }
}
