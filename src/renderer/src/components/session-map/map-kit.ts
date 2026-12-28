// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { StoreApi } from 'zustand'
import type { MapState } from './map-state'

export type MapSlice<T> = (set: StoreApi<MapState>['setState'], get: StoreApi<MapState>['getState']) => T

export const NOTHING_OPEN = {
  selected: null,
  drawing: null,
  spotlight: null,
  notice: null,
  filter: 'all',
  withoutHub: false,
  picker: false,
  keys: false,
  menu: null
} as const satisfies Partial<MapState>

export const NOTHING_FILTERED = { ...NOTHING_OPEN, query: '' } as const satisfies Partial<MapState>
