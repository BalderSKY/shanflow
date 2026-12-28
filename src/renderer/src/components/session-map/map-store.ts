// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { create } from 'zustand'
import { createMapActing } from './map-acting'
import { EMPTY_MAP } from './map-facts'
import { NOTHING_OPEN } from './map-kit'
import { createMapOpening } from './map-opening'
import { createMapPicking } from './map-picking'
import type { MapState } from './map-state'

export type * from './map-state'

export const useSessionMap = create<MapState>((set, get) => ({
  projectId: null,
  map: null,
  counts: null,
  sessions: [],
  shown: EMPTY_MAP,
  totals: null,
  pairs: [],
  ranking: [],
  hub: null,
  ...NOTHING_OPEN,
  query: '',
  open: false,
  placement: 'full',
  views: {},
  refits: 0,
  canvas: null,
  look: { zoom: 1, hubWay: null },
  waitingTarget: null,
  lastCalls: {},
  ...createMapOpening(set, get),
  ...createMapPicking(set, get),
  ...createMapActing(set, get)
}))

export const mapState = useSessionMap.getState
