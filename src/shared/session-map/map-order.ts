// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { SessionMapCount, SessionMapGuideline } from '@shared/protocol'
import { messagesByPair, pairKey } from './map-pairs'

const GUIDELINE_PULL = 2
const CROSSING_COST = 3
const WORTH_MOVING = 0.001

class ColumnOrder {
  private readonly partners: [partner: string, pull: number][][]
  private readonly rowOf = new Map<string, number>()

  public constructor(private readonly row: string[], pullOf: (a: string, b: string) => number) {
    const pulls = new Map(row.map((id) => [id, row.filter((other) => other !== id).map((other): [string, number] => [other, pullOf(id, other)]).filter(([, pull]) => pull > 0)]))
    this.partners = row.map((id) => pulls.get(id)!)
    row.forEach((id, i) => this.rowOf.set(id, i))
  }

  public settle(): string[] {
    let improved = true
    while (improved) {
      improved = false
      for (let from = 0; from < this.row.length; from++) if (this.improveFrom(from)) improved = true
    }
    return this.row
  }

  private improveFrom(from: number): boolean {
    let changes = this.changesFrom(from)
    let improved = false
    for (let to = 0; to < this.row.length; to++) {
      if (changes[to]! >= -WORTH_MOVING) continue
      this.move(from, to)
      changes = this.changesFrom(from)
      improved = true
    }
    return improved
  }

  private changesFrom(from: number): number[] {
    const changes = this.row.map(() => 0)
    for (const end of [0, this.row.length - 1]) {
      const step = Math.sign(end - from)
      for (let at = from, change = 0; at !== end; at += step) {
        change += this.move(at, at + step)
        changes[at + step] = change
      }
      this.move(end, from)
    }
    return changes
  }

  private move(from: number, to: number): number {
    const step = Math.sign(to - from)
    let change = 0
    for (let at = from; at !== to; at += step) change += this.swapWithNext(Math.min(at, at + step))
    return change
  }

  private swapWithNext(at: number): number {
    const upper = this.row[at]!
    const lower = this.row[at + 1]!
    const rowsOf = (index: number, other: string): [row: number, pull: number][] =>
      this.partners[index]!.filter(([partner]) => partner !== other).map(([partner, pull]) => [this.rowOf.get(partner)!, pull])
    const above = rowsOf(at, lower)
    const below = rowsOf(at + 1, upper)
    let change = 0
    for (const [row, pull] of above) change += row > at ? -pull : pull
    for (const [row, pull] of below) change += row > at ? pull : -pull
    for (const [x] of above) for (const [y] of below) if (x !== y) change += isCrossing(x, y, at) ? -CROSSING_COST : CROSSING_COST
    ;[this.row[at], this.row[at + 1]] = [lower, upper]
    ;[this.partners[at], this.partners[at + 1]] = [this.partners[at + 1]!, this.partners[at]!]
    this.rowOf.set(lower, at).set(upper, at + 1)
    return change
  }
}

const isCrossing = (upperPartner: number, lowerPartner: number, at: number): boolean =>
  upperPartner > at === lowerPartner > at ? upperPartner < lowerPartner : upperPartner > at

export function orderByTraffic(ids: readonly string[], guidelines: readonly SessionMapGuideline[], counts: readonly SessionMapCount[]): string[] {
  const totals = messagesByPair(counts)
  const guided = new Set(guidelines.map((g) => pairKey(g.from, g.to)))
  const pullOf = (a: string, b: string): number => Math.sqrt(totals.get(pairKey(a, b)) ?? 0) + (guided.has(pairKey(a, b)) ? GUIDELINE_PULL : 0)
  return new ColumnOrder([...ids], pullOf).settle()
}
