// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useScene } from './scene'

export function MapCarry() {
  const carried = useScene((s) => s.carried)
  if (!carried) return null
  const { name, says, at } = carried
  return (
    <div className="smap-carry" style={{ left: at.x, top: at.y }}>
      <span className="nm">{name}</span>
      <span className="says">{says}</span>
    </div>
  )
}
