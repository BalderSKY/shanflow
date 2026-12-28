// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MapLine } from '../geometry/map-lines'
import { useSessionMap } from '../map-store'
import { useScene } from './scene'
import { useBoxRects } from './useMapDrawing'

export function MapPreview({ line }: { line: MapLine | null }) {
  const pulling = useScene((s) => s.pulling)
  const drawing = useSessionMap((s) => s.drawing !== null)
  const boxes = useBoxRects()
  if (line) return <path className="smap-preview" d={line.path.d} />
  if (!pulling || !drawing) return null
  const { x, y } = boxes.find((box) => box.id === pulling.from)!
  return <path className="smap-preview" d={`M${x} ${y}L${pulling.to.x} ${pulling.to.y}`} />
}
