// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useStore } from '../../store'
import { sessionMapOnScreen } from '../../store/dock-visibility'
import { useT } from '../../i18n'
import { chordAria, chordLabel } from '../lib/chords'
import { SessionMapIcon } from '../icons'
import { TEST_IDS } from '../../testids'

export function openSessionMapPanel(): void {
  const s = useStore.getState()
  if (!s.pressHeldTool('sessionMap') && !sessionMapOnScreen(s)) s.summonTool('sessionMap')
}

export function SessionMapMoreRow({ onPick }: { onPick: () => void }) {
  const t = useT()
  return (
    <button
      data-testid={TEST_IDS.sessionMapMoreRow}
      aria-keyshortcuts={chordAria('sessionMap')}
      onClick={() => {
        onPick()
        openSessionMapPanel()
      }}
    >
      <SessionMapIcon />
      {t('session-map.title')}
      <span className="key">{chordLabel('sessionMap')}</span>
    </button>
  )
}
