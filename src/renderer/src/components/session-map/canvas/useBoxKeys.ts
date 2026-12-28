// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef } from 'react'
import { keyLetter } from '../../lib/keyboard'
import { isMenuKey } from '../../sidebar/row-keys'
import type { MapDirection } from '../geometry/camera'
import { nearestBox, nudged } from '../geometry/neighbours'
import { distance } from '../geometry/shapes'
import { titleMatches } from '../map-facts'
import { focusMap } from '../map-focus'
import { mapState } from '../map-store'
import type { CameraDesk, DrawnMap } from './camera-desk'
import { boxAt } from './map-target'
import { clearScene, scene, setScene } from './scene'

const WAYS: Record<string, MapDirection> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }

const closestTo = (sessionId: string, boxes: DrawnMap['boxes']): string | undefined => {
  const from = boxes.find((box) => box.id === sessionId)!
  return boxes.filter((box) => box.id !== sessionId).sort((p, q) => distance(from, p) - distance(from, q))[0]?.id
}

type Handlers = Pick<React.DOMAttributes<HTMLElement>, 'onKeyDown' | 'onKeyUp' | 'onFocus' | 'onBlur'>

export function useBoxKeys(desk: CameraDesk): Handlers {
  const nudging = useRef(false)

  function nudge(sessionId: string, way: MapDirection): void {
    if (!nudging.current) desk.keep()
    nudging.current = true
    setScene({ moving: { sessionId, at: nudged(scene().moving?.at ?? desk.box(sessionId)!, way) } })
    desk.lookAt(sessionId)
  }

  function letGo(): void {
    if (!nudging.current) return
    nudging.current = false
    const { sessionId, at } = scene().moving!
    void mapState().moveBox(sessionId, at)
    clearScene()
  }

  function arrow(sessionId: string, way: MapDirection, moves: boolean): void {
    if (moves) return nudge(sessionId, way)
    const found = titleMatches(mapState())
    const next = nearestBox(desk.box(sessionId)!, way, found ? desk.boxes.filter((box) => found.has(box.id)) : desk.boxes)
    if (next) desk.focus(next.id)
  }

  function takeOff(sessionId: string): void {
    const next = closestTo(sessionId, desk.boxes)
    if (next) desk.focus(next)
    else focusMap()
    void mapState().takeOff(sessionId)
  }

  function openMenu(sessionId: string, box: Element): void {
    const { left, bottom } = box.getBoundingClientRect()
    mapState().setMenu({ sessionId, pos: { x: left + 12, y: bottom, fromKeyboard: true } })
  }

  function actionOf(sessionId: string, e: React.KeyboardEvent): (() => void) | null {
    const way = WAYS[e.key]
    if (way && !e.shiftKey) return () => arrow(sessionId, way, e.altKey)
    if (isMenuKey(e)) return () => openMenu(sessionId, e.target as Element)
    if (e.key === 'Backspace' || e.key === 'Delete') return () => e.repeat || takeOff(sessionId)
    return keyLetter(e) === 'g' && !e.altKey ? () => mapState().beginDrawing(sessionId) : null
  }

  return {
    onKeyDown: (e) => {
      const sessionId = boxAt(e.target as Element)
      const act = sessionId === null || e.metaKey || e.ctrlKey ? null : actionOf(sessionId, e)
      if (!act) return
      e.preventDefault()
      act()
    },
    onKeyUp: (e) => {
      if (WAYS[e.key]) letGo()
    },
    onFocus: (e) => {
      const sessionId = boxAt(e.target)
      if (sessionId === null || !e.target.matches(':focus-visible')) return
      desk.lookAt(sessionId)
      setScene({ hover: { kind: 'box', sessionId } })
    },
    onBlur: () => {
      letGo()
      setScene({ hover: null })
    }
  }
}
