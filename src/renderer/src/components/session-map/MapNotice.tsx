// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect } from 'react'
import { useT } from '../../i18n'
import { Button } from '../controls'
import { focusMap } from './map-focus'
import { mapState, useSessionMap } from './map-store'
import { useTitleMatches } from './title-matches'

const SHOWN_MS = 5500

export function MapNotice() {
  const t = useT()
  const notice = useSessionMap((s) => s.notice)
  const noMatches = useTitleMatches()?.size === 0
  const { undo, clearAll, clearNotice } = mapState()
  useEffect(() => {
    if (!notice || notice.action === 'cancel') return
    const timer = setTimeout(clearNotice, SHOWN_MS)
    return () => clearTimeout(timer)
  }, [notice, clearNotice])
  return (
    <div className="smap-notice" role="status" hidden={!notice && !noMatches}>
      {notice?.text ?? (noMatches && t('board.filter.noMatches'))}
      {notice?.action && (
        <Button
          small
          variant="ghost"
          onClick={() => {
            focusMap()
            if (notice.action === 'undo') void undo()
            else clearAll()
          }}
        >
          {notice.action === 'undo' ? t('common.undo') : t('common.cancel')}
        </Button>
      )}
    </div>
  )
}
