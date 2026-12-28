// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { pairKey } from '@shared/session-map/map-pairs'
import { docZoom, layoutRect } from '../../../fontScale'
import { directionOutOfView, fitCamera, HOME, isSameCamera, keptCamera, openingCamera, pan, revealBox, toMap, toStage, zoomAround, type MapCamera } from '../geometry/camera'
import { drawnBounds, lineBounds, type MapLine } from '../geometry/map-lines'
import type { MapBoxRect } from '../geometry/obstacles'
import { cameraShowing, placePanel } from '../geometry/panel-place'
import { at, boundsOf, type Point, type Rect, type Size } from '../geometry/shapes'
import type { MapCanvasControls } from '../map-state'
import { mapState } from '../map-store'

export interface DrawnMap {
  readonly boxes: readonly MapBoxRect[]
  readonly lines: readonly MapLine[]
  readonly preview: MapLine | null
}

type ClientPoint = Pick<MouseEvent, 'clientX' | 'clientY'>

const ZOOM_STEP = 1.18
const WHEEL_ZOOM = 0.007
const GLIDE_MS = 240

export class CameraDesk implements MapCanvasControls {
  private stage: HTMLElement | null = null
  private paper: HTMLElement | null = null
  private drawn: DrawnMap = { boxes: [], lines: [], preview: null }
  private camera: MapCamera = HOME
  private movedForPanel = false
  private sought: readonly MapBoxRect[] = []
  private gliding: ReturnType<typeof setTimeout> | undefined

  public attach(stage: HTMLElement, paper: HTMLElement): () => void {
    this.stage = stage
    this.paper = paper
    const resized = new ResizeObserver(() => this.settle())
    const wheeled = (e: WheelEvent): void => this.wheel(e)
    resized.observe(stage)
    stage.addEventListener('wheel', wheeled, { passive: false })
    this.settle()
    return () => {
      resized.disconnect()
      stage.removeEventListener('wheel', wheeled)
      clearTimeout(this.gliding)
      this.stage = this.paper = null
    }
  }

  public get boxes(): DrawnMap['boxes'] {
    return this.drawn.boxes
  }

  public show(drawn: DrawnMap): void {
    this.drawn = drawn
    this.settle()
  }

  public keep(): void {
    this.movedForPanel = false
    this.sought = []
    mapState().saveView({ ...this.camera, panelWidth: this.size().w })
  }

  public refit(): void {
    mapState().forgetViews()
    this.settle()
  }

  public pan(dx: number, dy: number): void {
    this.move(pan(this.camera, dx, dy))
  }

  public zoom(step: 'in' | 'out'): void {
    this.move(zoomAround(this.camera, step === 'in' ? ZOOM_STEP : 1 / ZOOM_STEP, this.size()))
  }

  public fit(): void {
    mapState().closePanel()
    this.move(fitCamera(drawnBounds(this.drawn.boxes, this.drawn.lines), this.size()))
  }

  public showHub(): void {
    mapState().closePanel()
    this.glide(revealBox(this.box(mapState().hub!)!, this.camera, this.size()))
    this.keep()
  }

  public reveal(sessionId: string): void {
    this.lookAt(sessionId)
    this.focus(sessionId)
  }

  public lookAt(sessionId: string): void {
    const box = this.box(sessionId)
    if (box && !this.isInView(box)) this.move(revealBox(box, this.camera, this.size()))
  }

  public showThese(sessionIds: readonly string[]): void {
    const boxes = this.drawn.boxes.filter((box) => sessionIds.includes(box.id))
    const size = this.size()
    if (!boxes.some((box) => directionOutOfView(box, this.camera, size))) return
    this.glide(fitCamera(boundsOf(boxes), size))
    this.keep()
  }

  public seek(sessionIds: ReadonlySet<string> | null): void {
    const boxes = this.drawn.boxes.filter((box) => sessionIds?.has(box.id))
    if (!boxes.length && !this.sought.length) return
    this.movedForPanel = false
    this.sought = boxes
    this.glide(this.resting())
  }

  public focus(sessionId: string): void {
    this.stage!.querySelector<HTMLElement>(`[data-box="${sessionId}"]`)?.focus({ preventScroll: true })
  }

  public frame(panel: Size): { left: number; top: number } {
    const { left, top, camera } = placePanel(this.subject(), this.resting(), this.size(), panel)
    this.movedForPanel = true
    this.glide(camera)
    return { left, top }
  }

  public unframe(): void {
    if (!this.movedForPanel) return
    this.movedForPanel = false
    this.glide(this.resting())
  }

  public pointOf(client: ClientPoint): Point {
    return toMap(this.onStage(client), this.camera, this.size())
  }

  public onStage({ clientX, clientY }: ClientPoint): Point {
    const { left, top } = layoutRect(this.stage!)
    return at(clientX / docZoom() - left, clientY / docZoom() - top)
  }

  public box(sessionId: string): MapBoxRect | undefined {
    return this.drawn.boxes.find((box) => box.id === sessionId)
  }

  private isInView({ x, y, w, h }: Rect): boolean {
    const { zoom } = this.camera
    const size = this.size()
    const middle = toStage(at(x, y), this.camera, size)
    return Math.abs(middle.x - size.w / 2) + (w / 2) * zoom <= size.w / 2 && Math.abs(middle.y - size.h / 2) + (h / 2) * zoom <= size.h / 2
  }

  private wheel(e: WheelEvent): void {
    e.preventDefault()
    if (!this.drawn.boxes.length) return
    if (e.ctrlKey || e.metaKey) return this.move(zoomAround(this.camera, Math.exp(-e.deltaY * WHEEL_ZOOM), this.size(), this.onStage(e)))
    const sideways = e.shiftKey && !e.deltaX
    this.pan((sideways ? e.deltaY : e.deltaX) / docZoom(), sideways ? 0 : e.deltaY / docZoom())
  }

  private size(): Size {
    return { w: this.stage!.clientWidth, h: this.stage!.clientHeight }
  }

  private subject(): Rect[] {
    const selected = mapState().selected!
    if (selected.kind === 'box') return [this.box(selected.sessionId)!]
    const [a, b] = selected.kind === 'edit' ? [selected.from, selected.to] : [selected.a, selected.b]
    const line = this.drawn.lines.find(({ pair }) => pair.id === pairKey(a, b)) ?? this.drawn.preview
    return [this.box(a)!, this.box(b)!, ...(line ? [lineBounds(line)] : [])]
  }

  private resting(): MapCamera {
    const camera = this.unsought()
    return this.sought.length ? cameraShowing(this.sought, camera, this.size()) : camera
  }

  private unsought(): MapCamera {
    const { views, placement } = mapState()
    const { boxes, lines } = this.drawn
    const kept = keptCamera(views[placement], this.size())
    if (kept) return kept
    return boxes.length ? openingCamera(drawnBounds(boxes, lines), this.size(), boxes.find((box) => box.hub)) : HOME
  }

  private settle(): void {
    if (!this.stage?.clientWidth) return
    if (!this.movedForPanel) this.camera = this.resting()
    this.write()
  }

  private move(camera: MapCamera): void {
    const { x, y, zoom } = this.camera
    if (camera.x === x && camera.y === y && camera.zoom === zoom) return
    this.camera = camera
    this.keep()
    this.write()
  }

  private glide(camera: MapCamera): void {
    if (isSameCamera(camera, this.camera)) return
    this.camera = camera
    this.paper!.classList.add('glide')
    clearTimeout(this.gliding)
    this.gliding = setTimeout(() => this.paper?.classList.remove('glide'), GLIDE_MS)
    this.write()
  }

  private write(): void {
    const size = this.size()
    const { x, y } = toStage(at(0, 0), this.camera, size)
    this.paper!.style.transform = `translate(${x}px, ${y}px) scale(${this.camera.zoom})`
    this.stage!.style.backgroundPosition = `${x}px ${y}px`
    const { hub, setLook } = mapState()
    const hubBox = hub === null ? undefined : this.box(hub)
    setLook({ zoom: this.camera.zoom, hubWay: hubBox ? directionOutOfView(hubBox, this.camera, size) : null })
  }
}
