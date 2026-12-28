// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useShallow } from 'zustand/react/shallow'
import { titleMatches } from './map-facts'
import { useSessionMap } from './map-store'

export const useTitleMatches = (): ReadonlySet<string> | null => useSessionMap(useShallow(titleMatches))
