// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { BOARD_EYE, BOARD_MARK_BOX, BOARD_MARK_STROKE } from './marks/board-mark'

const SHIELD =
  'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'

const LUCIDE = {
  eye: BOARD_EYE,
  shield: SHIELD,
  shieldCheck: `${SHIELD}M9 12l2 2 4-4`,
  pencil: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4',
  board: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M9 3v18M15 3v18M3 9h6M9 14h6M15 8h6'
} as const

export function BoardGlyph({ kind }: { kind: keyof typeof LUCIDE }): React.JSX.Element {
  return (
    <svg className="bd-mark" viewBox={BOARD_MARK_BOX} aria-hidden="true" style={{ stroke: 'currentColor', strokeWidth: BOARD_MARK_STROKE }}>
      <path d={LUCIDE[kind]} />
    </svg>
  )
}

export function BoardBugGlyph(): React.JSX.Element {
  return (
    <svg className="bd-bug" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="5" width="6" height="8" rx="3" />
      <path d="M6.2 5V4a1.8 1.8 0 0 1 3.6 0v1M2.5 9H5M11 9h2.5M3 5.5l2 1.2M13 5.5l-2 1.2M3 13l2-1.5M13 13l-2-1.5" />
    </svg>
  )
}

export function BoardHeadGlyph({ kind }: { kind: 'find' | 'filter' | 'more' | 'chevron' | 'back' | 'next' | 'x' }): React.JSX.Element {
  const path = {
    find: (
      <g strokeWidth={1.4} strokeLinecap="round">
        <circle cx="7" cy="7" r="4.5" />
        <path d="M10.5 10.5L14 14" />
      </g>
    ),
    filter: <path d="M2.5 3h11L9.2 8.3V13l-2.4-1.2V8.3z" strokeWidth={1.4} strokeLinejoin="round" />,
    more: (
      <g fill="currentColor" stroke="none">
        <circle cx="3.5" cy="8" r="1.1" />
        <circle cx="8" cy="8" r="1.1" />
        <circle cx="12.5" cy="8" r="1.1" />
      </g>
    ),
    chevron: <path d="M4.5 6.5L8 10l3.5-3.5" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />,
    back: <path d="M10 3.5L5.5 8l4.5 4.5" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />,
    next: <path d="M6 3.5L10.5 8 6 12.5" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />,
    x: <path d="M4 4l8 8M12 4l-8 8" strokeWidth={1.4} strokeLinecap="round" />
  }[kind]
  return (
    <svg className={`bd-g ${kind}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
      {path}
    </svg>
  )
}
