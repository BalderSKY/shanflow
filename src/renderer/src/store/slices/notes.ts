// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { HookNote, HookNotePatch } from '@shared/protocol'
import { forgetAbove } from '../../thread/new-conversation'
import { opensPlanTurn } from '../thread-reconcile'
import type { ThreadItem } from '../types'
import { appendItem, nextId, updateNote } from '../helpers'
import type { EventHandlers } from './kit'
import { trace } from '../../components/lib/trace'
import { getT } from '../../i18n'

const evlog = trace('event')

export const notesEvents: EventHandlers<'note.added' | 'note.updated' | 'conversation.reset' | 'conversation.renewed'> = {
  'note.added': (set, _get, e) => {
    const sid = e.sessionId
    evlog('note.added', { sid, id: e.note.id, kind: e.note.kind })
    appendItem(set, sid, { id: e.note.id, role: 'note', note: e.note })
  },

  'note.updated': (set, _get, e) => {
    evlog('note.updated', { sid: e.sessionId, noteId: e.noteId })
    updateNote(set, e.sessionId, e.noteId, (it) =>
      it.note.kind === 'hook' ? { ...it, note: mergeHook(it.note, e.patch) } : it
    )
  },

  'conversation.reset': (set, _get, e) => {
    const sid = e.sessionId
    evlog('conversation.reset', { sid })
    set((s) => ({
      threads: { ...s.threads, [sid]: [{ id: nextId(), role: 'scope', label: getT()('chrome.thread.conversationReset') }] }
    }))
  },

  'conversation.renewed': (set, _get, e) => {
    const sid = e.sessionId
    evlog('conversation.renewed', { sid })
    set((s) => ({ threads: { ...s.threads, [sid]: withNewConversation(s.threads[sid] ?? [], e.itemId) } }))
  }
}

function withNewConversation(items: ThreadItem[], id: string): ThreadItem[] {
  const at = Math.max(items.findLastIndex(opensPlanTurn), 0)
  if (!items.slice(0, at).some((it) => it.role === 'user' || it.role === 'assistant')) return items
  return forgetAbove(items.toSpliced(at, 0, { id, role: 'notice', notice: { kind: 'new-conversation' } }))
}

function mergeHook(note: HookNote & { id: string }, patch: HookNotePatch): HookNote & { id: string } {
  return {
    ...note,
    ...(patch.phase !== undefined ? { phase: patch.phase } : {}),
    ...(patch.outcome !== undefined ? { outcome: patch.outcome } : {}),
    ...(patch.text !== undefined ? { text: patch.text } : {})
  }
}
