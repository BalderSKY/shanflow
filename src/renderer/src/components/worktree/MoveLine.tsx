// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useStore } from '../../store'
import { movesBeside, type MoveDraft } from '../../store/worktree-move'
import { useT } from '../../i18n'
import { NODE, withNodes } from '../../i18n/rich'

export function MoveLine({ move }: { move: MoveDraft }) {
  const t = useT()
  const beside = useStore(useShallow((s) => movesBeside(s, move).map((x) => x.id)))
  const title = useStore((s) => s.sessions.find((x) => x.id === beside[0])?.title)
  const recount = useStore((s) => s.recountMove)
  const { carry } = move
  useEffect(() => {
    if (carry !== null) recount()
  }, [beside.join()])
  if (!carry) return null
  const said = title
    ? t('chrome.wt.moveCopied', { count: carry, files: NODE[0], title, others: beside.length - 1 })
    : t('chrome.wt.carry', { files: NODE[0] })
  return (
    <p className="wf-carry" role="status">
      {withNodes(said, <b>{t('chrome.wt.changedFiles', { count: carry })}</b>)}
    </p>
  )
}
