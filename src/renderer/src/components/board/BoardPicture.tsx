// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MouseEvent } from 'react'
import { useT } from '../../i18n'
import { Close } from '../icons'

export interface BoardPictureProps {
  name: string
  url: string | undefined
  size?: string | undefined
  open?: ((e: MouseEvent) => void) | undefined
  remove?: (() => void) | undefined
}

export function BoardPicture({ name, url, size, open, remove }: BoardPictureProps) {
  const t = useT()
  const label = size ? `${name} · ${size}` : name
  return (
    <span className="bd-picture">
      <button
        className="bd-pic"
        data-tip={label}
        aria-label={name}
        style={url ? { backgroundImage: `url("${url}")` } : undefined}
        onClick={open}
        onKeyDown={(e) => {
          if (!remove || (e.key !== 'Backspace' && e.key !== 'Delete')) return
          e.preventDefault()
          remove()
        }}
      />
      {remove && (
        <button className="bd-pic-x" aria-label={t('composer.removeNamed', { name })} data-tip={t('common.remove')} onClick={remove}>
          <Close />
        </button>
      )}
    </span>
  )
}
