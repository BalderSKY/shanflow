// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { Fragment, type ReactNode } from 'react'
import { dayLabel } from '../browser/menu/when'

interface Day<T> {
  label: string
  items: T[]
}

function byDay<T>(ordered: readonly T[], at: (item: T) => string): Day<T>[] {
  const now = Date.now()
  const days: Day<T>[] = []
  for (const item of ordered) {
    const label = dayLabel(Date.parse(at(item)), now)
    const last = days.at(-1)
    if (last?.label === label) last.items.push(item)
    else days.push({ label, items: [item] })
  }
  return days
}

export function ByDay<T>({ items, at, draw }: { items: readonly T[]; at: (item: T) => string; draw: (item: T) => ReactNode }): React.JSX.Element {
  return (
    <>
      {byDay(items, at).map((day) => (
        <Fragment key={day.label}>
          <div className="pmsg-day">{day.label}</div>
          {day.items.map(draw)}
        </Fragment>
      ))}
    </>
  )
}
