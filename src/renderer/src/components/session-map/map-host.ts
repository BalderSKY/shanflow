// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { createContext, useContext } from 'react'

export interface MapHost {
  openSession(sessionId: string): void
  readonly close: (() => void) | null
  covered(): boolean
}

const MapHostContext = createContext<MapHost | null>(null)

export const MapHostProvider = MapHostContext.Provider

export function useMapHost(): MapHost {
  return useContext(MapHostContext)!
}
