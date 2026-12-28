// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapPairKind } from '@shared/session-map/map-pairs'

const DASHES: Partial<Record<MapPairKind, string>> = { unused: '4 3', new: '1 3' }

export function KindMark({ kind }: { kind: MapPairKind }) {
  return (
    <svg className={`smap-mark ${kind}`} viewBox="0 0 24 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M1 7H22" strokeDasharray={DASHES[kind]} />
      {kind === 'plain' ? <circle cx="22" cy="7" r="1.5" fill="currentColor" /> : <path d="M16 3l6 4-6 4" strokeLinejoin="round" />}
    </svg>
  )
}
