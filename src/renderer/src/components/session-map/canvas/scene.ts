// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { create } from 'zustand'
import type { Point } from '../geometry/shapes'

export type MapSpot = { kind: 'box'; sessionId: string } | { kind: 'pair'; a: string; b: string }

export interface CarriedSession {
  readonly name: string
  readonly says: string
  readonly at: Point
}

interface Scene {
  readonly hover: MapSpot | null
  readonly moving: { readonly sessionId: string; readonly at: Point } | null
  readonly pulling: { readonly from: string; readonly to: Point } | null
  readonly grabbing: boolean
  readonly carried: CarriedSession | null
}

const STILL: Scene = { hover: null, moving: null, pulling: null, grabbing: false, carried: null }

export const useScene = create<Scene>(() => STILL)
export const scene = useScene.getState
export const setScene = useScene.setState
export const clearScene = (): void => setScene(STILL)
