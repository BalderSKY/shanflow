// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef } from 'react'
import { useT } from '../../i18n'
import { BoxDetail } from './panel/BoxDetail'
import { GuidelineForm } from './panel/GuidelineForm'
import { LineDetail } from './panel/LineDetail'
import { usePanelFocus } from './panel/usePanelFocus'
import { usePanelPlace } from './panel/usePanelPlace'
import { useSessionMap, type MapSelection } from './map-store'

function Detail({ selected }: { selected: MapSelection }) {
  switch (selected.kind) {
    case 'box':
      return <BoxDetail key={selected.sessionId} sessionId={selected.sessionId} />
    case 'pair':
      return <LineDetail key={`${selected.a} ${selected.b}`} a={selected.a} b={selected.b} />
    case 'edit':
      return <GuidelineForm key={`${selected.from} ${selected.to}`} from={selected.from} to={selected.to} />
  }
}

function PanelShown({ selected }: { selected: MapSelection }) {
  const t = useT()
  const panel = useRef<HTMLElement>(null)
  const corner = usePanelPlace(panel, selected)
  usePanelFocus(panel, selected)
  return (
    <section ref={panel} className="smap-panel" role="dialog" aria-label={t('session-map.panel.label')} tabIndex={-1} style={corner}>
      <Detail selected={selected} />
    </section>
  )
}

export function MapPanel(): React.JSX.Element | null {
  const selected = useSessionMap((s) => s.selected)
  return selected && <PanelShown selected={selected} />
}
