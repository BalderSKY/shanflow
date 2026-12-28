// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useState, type ReactNode } from 'react'
import { useT } from '../../../i18n'
import { cx } from '../../controls/Button'
import { RailMenu, type MenuPos } from '../../sidebar/RailMenu'
import { isMenuKey } from '../../sidebar/row-keys'
import { useBoardHost } from '../board-host'

const records = (page: Element): HTMLElement[] => [...page.querySelectorAll<HTMLElement>('[data-record]')]

export function focusItemPage(page: HTMLElement): void {
  page.focus()
}

function focusNear(page: HTMLElement, at: number): void {
  if (document.activeElement !== document.body) return
  const left = records(page)
  const next = left[at] ?? left[at - 1]
  if (next) next.focus()
  else focusItemPage(page)
}

export interface BoardItemRecordProps {
  itemNumber: number
  outputs: number[]
  remove: string
  open?: (() => void) | undefined
  className: string
  tip?: string | undefined
  children: ReactNode
}

export function BoardItemRecord({ itemNumber, outputs, remove, open, className, tip, children }: BoardItemRecordProps) {
  const t = useT()
  const s = useBoardHost().store.getState
  const [menu, setMenu] = useState<{ pos: MenuPos; from: HTMLElement } | null>(null)
  const close = (): void => setMenu(null)
  const Shell = open ? 'button' : 'div'
  const showAt = (e: React.SyntheticEvent<HTMLElement>, pos: MenuPos): void => {
    e.preventDefault()
    e.stopPropagation()
    setMenu({ pos, from: e.currentTarget })
  }
  const removeIt = ({ from }: { from: HTMLElement }): void => {
    const page = from.closest<HTMLElement>('.bdi')!
    const at = records(page).indexOf(from)
    close()
    void s()
      .actOnBoard({ op: 'remove_output', itemNumber, outputs })
      .then(() => setTimeout(() => focusNear(page, at), 0))
  }
  const own = outputs.length
    ? {
        'data-record': '',
        tabIndex: 0,
        'aria-haspopup': 'menu' as const,
        onContextMenu: (e: React.MouseEvent<HTMLElement>) => showAt(e, { x: e.clientX, y: e.clientY }),
        onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
          if (!isMenuKey(e)) return
          const r = e.currentTarget.getBoundingClientRect()
          showAt(e, { x: r.left + 12, y: r.bottom, fromKeyboard: true })
        }
      }
    : {}
  return (
    <>
      <Shell className={cx(className, menu && 'on')} data-tip={tip} onClick={open} {...own}>
        {children}
      </Shell>
      {menu && (
        <RailMenu pos={menu.pos} onClose={close} className="ctx-menu bd-menu">
          {open && (
            <>
              <button
                onClick={() => {
                  close()
                  open()
                }}
              >
                {t('board.cardMenu.open')}
              </button>
              <div className="rail-div" role="separator" />
            </>
          )}
          <button onClick={() => removeIt(menu)}>{remove}</button>
        </RailMenu>
      )}
    </>
  )
}
