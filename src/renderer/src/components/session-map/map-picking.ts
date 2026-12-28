// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { getT } from '../../i18n'
import { nameIn } from './map-facts'
import { NOTHING_FILTERED, NOTHING_OPEN, type MapSlice } from './map-kit'
import { drawingNotice } from './map-notices'
import type { MapPicking, MapState } from './map-state'

const PANEL_AWAY = { picker: false, keys: false, menu: null } as const

function nextBack({ picker, keys, drawing, selected, filter, withoutHub, spotlight, query }: MapState): Partial<MapState> | null {
  if (picker) return { picker: false }
  if (keys) return { keys: false }
  if (drawing) return NOTHING_OPEN
  if (selected) return { selected: null }
  return filter !== 'all' || withoutHub || spotlight || query ? NOTHING_FILTERED : null
}

export const createMapPicking: MapSlice<MapPicking> = (set, get) => ({
  selectBox: (sessionId) => set({ ...PANEL_AWAY, selected: { kind: 'box', sessionId } }),
  selectPair: (a, b) => set({ ...PANEL_AWAY, selected: { kind: 'pair', a, b } }),
  editGuideline: (from, to) => set({ ...NOTHING_OPEN, selected: { kind: 'edit', from, to } }),
  closePanel: () => set({ selected: null }),
  setFilter: (filter) => set({ filter, selected: null }),
  setWithoutHub: (withoutHub) => set({ withoutHub, selected: null }),
  setQuery: (query) => set({ query, selected: null, spotlight: null }),
  beginDrawing: (from) => {
    const { shown, sessions } = get()
    if (shown.boxes.length < 2) return set({ ...NOTHING_OPEN, notice: { text: getT()('session-map.draw.second') } })
    set({ ...NOTHING_OPEN, drawing: { from: from ?? null }, notice: drawingNotice(from === undefined ? null : nameIn(sessions, from)) })
  },
  pickBox: (sessionId) => {
    const { drawing, selectBox, beginDrawing, editGuideline } = get()
    if (!drawing) return selectBox(sessionId)
    if (drawing.from === null) return beginDrawing(sessionId)
    if (drawing.from !== sessionId) editGuideline(drawing.from, sessionId)
  },
  setPicker: (picker) => set(picker ? { ...NOTHING_OPEN, picker } : { picker }),
  setKeys: (keys) => set(keys ? { ...NOTHING_OPEN, keys } : { keys }),
  setMenu: (menu) => set(menu ? { ...NOTHING_OPEN, menu } : { menu }),
  clearNotice: () => set({ notice: null }),
  clearAll: () => set(NOTHING_OPEN),
  stepBack: () => {
    const back = nextBack(get())
    if (back) set(back)
    return back !== null
  }
})
