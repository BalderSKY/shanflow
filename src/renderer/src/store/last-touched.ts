// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
let last: Element | null = null

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => (last = e.target instanceof Element ? e.target : null), true)
  window.addEventListener(
    'focusin',
    (e) => {
      const at = e.target as Element
      if (!last?.isConnected || !at.contains(last)) last = at
    },
    true
  )
}

export const lastTouched = (): Element | null => (last?.isConnected ? last : null)
