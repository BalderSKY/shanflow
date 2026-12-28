// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useT } from '../../i18n'
import { Button } from '../controls'
import { focusMap } from './map-focus'
import { mapState, useSessionMap } from './map-store'

function MapDrawing() {
  return (
    <svg viewBox="0 0 230 120" aria-hidden="true">
      <g className="route">
        <path d="M78 60C126 60 103 16 151 16M78 60H151M78 60C126 60 103 104 151 104" />
        <path d="m141 12 7 4-7 4m0 80 7 4-7 4" />
        <path d="M215 16C242 16 242 60 215 60" strokeDasharray="3 4" />
      </g>
      <rect x="2" y="41" width="76" height="38" rx="7" />
      <rect x="151" y="2" width="64" height="28" rx="6" />
      <rect x="151" y="46" width="64" height="28" rx="6" />
      <rect x="151" y="90" width="64" height="28" rx="6" />
      <path className="stub" d="M13 55h52M13 65h26M162 16h35M162 60h24M162 104h41" />
      <circle cx="78" cy="60" r="4" fill="currentColor" />
    </svg>
  )
}

export function MapEmpty() {
  const t = useT()
  const counting = useSessionMap((s) => s.totals === null)
  const addThem = (): void => {
    focusMap()
    void mapState().addBusiest()
  }
  return (
    <div className="smap-empty">
      <MapDrawing />
      <p>{t('session-map.empty.line')}</p>
      <Button variant="primary" tip={t('session-map.empty.busiestTip')} disabled={counting} onClick={addThem}>
        {t('session-map.add.busiest')}
      </Button>
    </div>
  )
}
