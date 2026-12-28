// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapCallNote } from '@shared/protocol'
import { getT } from '../../i18n'
import type { MapNoticeAt } from './map-state'

export function takenOffNotice(name: string, n: number, marked: boolean): MapNoticeAt {
  const t = getT()
  const text = marked
    ? n
      ? t('session-map.notice.takenBoth', { name, n })
      : t('session-map.notice.takenMark', { name })
    : n
      ? t('session-map.notice.takenGuidelines', { name, n })
      : t('session-map.notice.taken', { name })
  return { text, action: 'undo' }
}

export function dispatcherNotice(name: string, was: string | null, now: boolean): MapNoticeAt {
  const t = getT()
  if (!now) return { text: t('session-map.notice.dispatcherOff', { name }), action: 'undo' }
  const text = was === null ? t('session-map.notice.dispatcher', { name }) : t('session-map.notice.dispatcherInstead', { name, was })
  return { text, action: 'undo' }
}

export const agentNotice = ({ by, changes }: SessionMapCallNote, undoable: boolean): MapNoticeAt => ({
  text: getT()('session-map.notice.byAgent', { n: changes, name: by }),
  ...(undoable ? { action: 'undo' as const } : {})
})

export const drawingNotice = (from: string | null): MapNoticeAt => ({
  text: from === null ? getT()('session-map.draw.from') : getT()('session-map.draw.to', { name: from }),
  action: 'cancel'
})
