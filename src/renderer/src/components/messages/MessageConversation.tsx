// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { ChatMessage } from '@shared/protocol'
import { useStore } from '../../store'
import { useT } from '../../i18n'
import { timeLabel } from '../browser/menu/when'
import { Mail, SentPlane } from '../icons'
import { SentMessage } from '../thread/gates/SentMessage'
import { ByDay } from './ByDay'

const AT_END = 24

const NONE: ChatMessage[] = []

interface NewestInView {
  scroller: RefObject<HTMLDivElement | null>
  onScroll(): void
  hold(): void
}

function useNewestInView(): NewestInView {
  const scroller = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  const laidOut = useRef(0)
  useLayoutEffect(() => {
    const el = scroller.current!
    const ro = new ResizeObserver(() => {
      laidOut.current = el.scrollHeight
      if (following.current) el.scrollTop = el.scrollHeight
    })
    ro.observe(el)
    ro.observe(el.firstElementChild!)
    return () => ro.disconnect()
  }, [])
  return {
    scroller,
    onScroll: () => {
      const el = scroller.current!
      if (el.scrollHeight !== laidOut.current) return
      following.current = el.scrollHeight - el.scrollTop - el.clientHeight < AT_END
    },
    hold: () => {
      following.current = false
    }
  }
}

function Message({ message, onToggle }: { message: ChatMessage; onToggle: () => void }): React.JSX.Element {
  const t = useT()
  const [open, setOpen] = useState(false)
  const toggle = (): void => {
    onToggle()
    setOpen(!open)
  }
  return (
    <div className={message.mine ? 'pmsg-item mine' : 'pmsg-item'}>
      <div className="pmsg-meta">
        {message.mine ? <SentPlane /> : <Mail />}
        <span className="pmsg-way">{t(message.mine ? 'chrome.messages.sent' : 'chrome.messages.received')}</span>
        <time dateTime={message.at}>{timeLabel(Date.parse(message.at))}</time>
      </div>
      <SentMessage title={message.title} body={message.text} open={open} onToggle={toggle} />
    </div>
  )
}

export function MessageConversation({ sessionId, peerId }: { sessionId: string; peerId: string }): React.JSX.Element {
  const messages = useStore((s) => s.chatHistory[`${sessionId}::${peerId}`]) ?? NONE
  const { scroller, onScroll, hold } = useNewestInView()
  return (
    <div className="pmsg-scroll" ref={scroller} onScroll={onScroll}>
      <div>
        <ByDay items={messages} at={(m) => m.at} draw={(m) => <Message key={`${m.at} ${m.mine}`} message={m} onToggle={hold} />} />
      </div>
    </div>
  )
}
