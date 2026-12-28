// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useStore } from '../../store'
import { overlayAbove } from '../../store/surface-ladder'
import type { MapHost } from './map-host'

export const MAIN_MAP_HOST: MapHost = {
  openSession: (sessionId) => void useStore.getState().openSession(sessionId),
  close: () => useStore.getState().closeSessionMap(),
  covered: () => overlayAbove(useStore.getState(), 'sessionMapOut')
}
