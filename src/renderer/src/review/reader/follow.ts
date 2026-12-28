// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { Change } from './model'
import type { Row } from './rows'
import type { Place } from './geometry'

interface Followed {
  line: number
  gone: boolean
}

function followIn(was: Change['add'], now: Change['add'], k: number): Followed {
  const room = Math.min(was.length, now.length)
  let head = 0
  while (head < room && was[head]!.text === now[head]!.text) head++
  if (k < head) return { line: k, gone: false }
  let tail = 0
  while (tail < room - head && was.at(-1 - tail)!.text === now.at(-1 - tail)!.text) tail++
  if (k >= was.length - tail) return { line: k + now.length - was.length, gone: false }
  return { line: Math.min(k, now.length - tail), gone: true }
}

function followLine(n: number, was: Change[], now: Change[]): Followed {
  const from = was.findLast((c) => c.newAt <= n)
  const k = from ? n - from.newAt : 0
  const inside = !!from && k < from.add.length
  const old = !from ? n : inside ? from.oldAt : from.oldAt + from.del.length + k - from.add.length
  const to = now.findLast((c) => c.oldAt <= old)
  if (!to) return { line: old, gone: false }
  const after = old - to.oldAt - to.del.length
  if (inside && after <= 0) {
    const at = followIn(from.add, to.add, k)
    return { ...at, line: to.newAt + at.line }
  }
  if (after >= 0) return { line: to.newAt + to.add.length + after, gone: false }
  return { line: to.newAt + Math.min(old - to.oldAt, Math.max(0, to.add.length - 1)), gone: true }
}

export function followPlace(place: Place, now: Change[], rows: Row[]): Place | null {
  if (place.changes === now) return place
  const back = place.before && followPlace(place.before, now, rows)
  if (back && rows.some((r) => r.k === 'line' && r.n === back.newLine && r.text === place.before!.text)) return back
  const { line, gone } = followLine(place.newLine, place.changes, now)
  const row = rows.find((r) => r.k === 'line' && r.n === line) as { text: string } | undefined
  if (!gone && row && row.text !== place.text) return null
  return { ...place, newLine: line, changes: now, text: row?.text ?? place.text }
}
