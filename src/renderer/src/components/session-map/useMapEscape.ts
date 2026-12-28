// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { RefObject } from 'react'
import type { SessionMapPlacement } from '@shared/protocol'
import { useEscape } from '../lib/overlay/escape'
import { useMapHost } from './map-host'
import { mapState } from './map-store'

export function useMapEscape(root: RefObject<HTMLElement | null>, placement: SessionMapPlacement): void {
  const host = useMapHost()
  useEscape(
    true,
    () => {
      if (host.covered() || (placement === 'dock' && !root.current!.closest('.smap-shell')!.contains(document.activeElement))) return false
      if (mapState().stepBack()) return true
      host.close?.()
      return host.close !== null
    },
    true
  )
}
