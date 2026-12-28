// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SVGProps } from 'react'

const stroked = (d: string) =>
  function MapIcon(p: SVGProps<SVGSVGElement>) {
    return (
      <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
        <path d={d} />
      </svg>
    )
  }

export const SessionMapIcon = stroked(
  'M7 12h10M6 10l4-4m4 12 4-4M7 12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0M22 12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0M14.5 4.5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0M14.5 19.5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0'
)
export const DrawGuidelineIcon = stroked('M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 15v-4a5 5 0 0 1 5-5h10m-5-4 5 4-5 5')
export const NestedSessionsIcon = stroked('m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5')
export const SignpostIcon = stroked('M12 13v8M12 3v3M4 6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h13a2 2 0 0 0 1.2-.4l3.4-2.3a1 1 0 0 0 0-1.6l-3.4-2.3A2 2 0 0 0 17 6z')
export const ArrangeBoxesIcon = stroked('M3 8h7v8H3zM14 3h7v7h-7zM14 14h7v7h-7z')
export const FitMapIcon = stroked('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6')
export const MapKeysIcon = stroked('M2 6h20v13H2zM6 10h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8')
export const MapUndoIcon = stroked('M3 10h12a6 6 0 0 1 0 12h-4M9 4l-6 6 6 6')
export const MapArrowIcon = stroked('M3 12h18m-6-6 6 6-6 6')
