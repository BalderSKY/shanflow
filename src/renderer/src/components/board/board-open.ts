// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
const TRIES = 8
const FRAME_MS = 16

const find = (selector: string): HTMLElement | null => document.querySelector<HTMLElement>(selector)

export const firstBoardEntry = (): HTMLElement | null => find('.bd-area .bd-entry')

export const firstBoardStop = (): HTMLElement | null => find('.bd-area :is(.bd-entry, button.bd-ghead)')

export const focusItemTitle = (): void => void setTimeout(() => find('.bdi-title')?.focus({ preventScroll: true }), 0)

export const focusNextItem = (): void =>
  void setTimeout(() => (find('.bd-step-next:not(:disabled)') ?? find('.bdi-title'))?.focus({ preventScroll: true }), 0)

export function focusEntry(itemNumber: number, order: readonly number[], tries = TRIES): void {
  setTimeout(() => {
    const entryOf = (n: number): HTMLElement | null => find(`.bd-area .bd-entry[data-n="${n}"]`)
    if (!entryOf(itemNumber) && tries > 0) return focusEntry(itemNumber, order, tries - 1)
    const at = Math.max(0, order.indexOf(itemNumber))
    const near = [itemNumber, ...order.slice(at), ...order.slice(0, at).reverse()]
    const entry = near.map(entryOf).find(Boolean) ?? firstBoardStop() ?? find('.bd-mode')
    entry?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    entry?.focus({ preventScroll: true })
  }, tries === TRIES ? 0 : FRAME_MS)
}
