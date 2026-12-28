// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { distance, type Point } from '../geometry/shapes'
import { mapState } from '../map-store'
import type { CameraDesk } from './camera-desk'
import { boxAt, lineAt } from './map-target'
import { clearScene, setScene } from './scene'

type Grip = { kind: 'ground' } | { kind: 'box' | 'port'; sessionId: string }

interface Drag {
  move(e: PointerEvent): void
  drop(e: PointerEvent): void
}

const DRAG_FROM_PX = 4

function gripOn(target: Element): Grip | null {
  const sessionId = boxAt(target)
  if (sessionId === null) return lineAt(target) ? null : { kind: 'ground' }
  return mapState().drawing ? null : { kind: target.closest('.smap-port') ? 'port' : 'box', sessionId }
}

function dragGround(desk: CameraDesk, from: PointerEvent): Drag {
  let last = desk.onStage(from)
  setScene({ hover: null, grabbing: true })
  return {
    move: (e) => {
      const now = desk.onStage(e)
      desk.pan(last.x - now.x, last.y - now.y)
      last = now
    },
    drop: () => {}
  }
}

function dragBox(desk: CameraDesk, sessionId: string, from: PointerEvent): Drag {
  desk.keep()
  mapState().closePanel()
  const box = desk.box(sessionId)!
  const held = desk.pointOf(from)
  const at = (e: PointerEvent): Point => {
    const now = desk.pointOf(e)
    return { x: Math.round(box.x + now.x - held.x), y: Math.round(box.y + now.y - held.y) }
  }
  setScene({ hover: null, grabbing: true })
  return { move: (e) => setScene({ moving: { sessionId, at: at(e) } }), drop: (e) => void mapState().moveBox(sessionId, at(e)) }
}

function pullGuideline(desk: CameraDesk, sessionId: string): Drag {
  mapState().beginDrawing(sessionId)
  return {
    move: (e) => setScene({ hover: null, pulling: { from: sessionId, to: desk.pointOf(e) } }),
    drop: (e) => {
      const { drawing, editGuideline, clearAll } = mapState()
      const to = boxAt(document.elementFromPoint(e.clientX, e.clientY))
      if (drawing && to && to !== sessionId) editGuideline(sessionId, to)
      else if (drawing) clearAll()
    }
  }
}

function dragOf(grip: Grip, desk: CameraDesk, from: PointerEvent): Drag {
  if (grip.kind === 'ground') return dragGround(desk, from)
  return grip.kind === 'port' ? pullGuideline(desk, grip.sessionId) : dragBox(desk, grip.sessionId, from)
}

export class CanvasPress {
  public dragging = false
  private listening = new AbortController()

  public constructor(private readonly desk: CameraDesk) {}

  public start(down: PointerEvent): void {
    const grip = down.button === 0 ? gripOn(down.target as Element) : null
    if (!grip) return
    let drag: Drag | undefined
    const move = (e: PointerEvent): void => {
      if (!drag && distance({ x: down.clientX, y: down.clientY }, { x: e.clientX, y: e.clientY }) < DRAG_FROM_PX) return
      this.dragging = true
      drag ??= dragOf(grip, this.desk, down)
      drag.move(e)
    }
    const end = (e: PointerEvent): void => {
      this.stop()
      if (!drag) return
      if (e.type === 'pointerup') drag.drop(e)
      clearScene()
      setTimeout(() => (this.dragging = false))
    }
    this.stop()
    this.listening = new AbortController()
    const { signal } = this.listening
    window.addEventListener('pointermove', move, { signal })
    window.addEventListener('pointerup', end, { signal })
    window.addEventListener('pointercancel', end, { signal })
  }

  public stop(): void {
    this.listening.abort()
  }
}
