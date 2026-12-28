// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { ReactNode } from 'react'
import { useT } from '../../../i18n'
import { IconButton } from '../../controls'
import { Close } from '../../icons'
import { mapState } from '../map-store'

export function PanelHead({ children }: { children: ReactNode }) {
  const t = useT()
  return (
    <header className="smap-phead">
      <h2>{children}</h2>
      <IconButton small variant="ghost" label={t('session-map.panel.close')} onClick={() => mapState().closePanel()}>
        <Close />
      </IconButton>
    </header>
  )
}
