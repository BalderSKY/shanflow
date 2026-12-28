// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useState } from 'react'
import { isOnMap } from '@shared/session-map/map-rules'
import { getT } from '../../../i18n'
import { draggedSession, payloadFor, SESSION_MIME } from '../../sidebar/reorder'
import { nameIn, rootIn } from '../map-facts'
import { mapState } from '../map-store'
import type { CameraDesk } from './camera-desk'
import { setScene, type CarriedSession } from './scene'

const carriedId = (e: React.DragEvent): string | null | undefined => (e.dataTransfer.types.includes(SESSION_MIME) ? draggedSession(e) : undefined)

const isOurs = (sessionId: string): boolean => mapState().sessions.some((x) => x.id === sessionId)

function carriedOver(sessionId: string): Omit<CarriedSession, 'at'> | null {
  const { shown, sessions } = mapState()
  const root = rootIn(sessions, sessionId)
  const t = getT()
  if (isOnMap(shown, root)) return { name: nameIn(sessions, root), says: t('session-map.drag.there') }
  return root === sessionId ? null : { name: nameIn(sessions, root), says: t('session-map.drag.nested') }
}

type Handlers = Pick<React.DOMAttributes<HTMLElement>, 'onDragOver' | 'onDragLeave' | 'onDrop'>

export function useSidebarDrop(desk: CameraDesk): Handlers & { over: boolean } {
  const [over, setOver] = useState(false)
  const leave = (): void => {
    setOver(false)
    setScene({ carried: null })
  }
  return {
    over,
    onDragOver: (e) => {
      const id = carriedId(e)
      if (id === undefined || (id !== null && !isOurs(id))) return
      e.preventDefault()
      setOver(true)
      const carried = id === null ? null : carriedOver(id)
      setScene({ carried: carried && { ...carried, at: desk.onStage(e) } })
    },
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) leave()
    },
    onDrop: (e) => {
      leave()
      const dragged = payloadFor(e)
      if (!dragged || !isOurs(dragged.id)) return
      e.preventDefault()
      desk.keep()
      const { x, y } = desk.pointOf(e)
      void mapState().addSession(dragged.id, { x: Math.round(x), y: Math.round(y) })
    }
  }
}
