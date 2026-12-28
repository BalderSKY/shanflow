// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { MoveToWorktreeResult, ProjectWorktree, Session } from '@shared/protocol'
import type { AgentRun, Ports } from '../ports'
import { logger } from '../platform/logger'
import { requireSession } from './session-lookup'
import type { WorktreeCoordinator } from './worktree-coordinator'

const mlog = logger('worktree')

export interface WorktreeMoveHost {
  engine: {
    isRunning: (sessionId: string) => boolean
    parkedRun: (sessionId: string) => AgentRun | undefined
    evictParked: (sessionId: string) => void
    backgroundAgents: (sessionId: string) => number
  }
  worktrees: Pick<WorktreeCoordinator, 'createForProject'> & { locks: Pick<WorktreeCoordinator['locks'], 'sync'> }
}

const atWork = (run: AgentRun | undefined): boolean => !!run && (!!run.hasBackgroundTasks?.() || !!run.hasPendingTurns?.())

const sharesFolder = (s: Session, session: Session): boolean => s.projectId === session.projectId && !s.worktree && !s.enteredWorktree

export class WorktreeMove {
  public constructor(
    private readonly ports: Pick<Ports, 'sessionStore' | 'transcripts' | 'worktreeMetaStore'>,
    private readonly host: WorktreeMoveHost
  ) {}

  public async move(sessionId: string, name: string, copy = false): Promise<MoveToWorktreeResult> {
    const session = requireSession(this.ports, sessionId)
    if (session.worktree || session.enteredWorktree) return { ok: false, reason: 'invalid' }
    let held = this.heldBy(session, copy)
    if (held) return held
    const refuse = (): boolean => !!(held = this.heldBy(session, copy))
    const res = await this.host.worktrees.createForProject(session.projectId, name, undefined, { from: session.projectPath, by: copy ? 'copy' : 'carry', refuse })
    if (!res.ok) return held ?? res
    const current = this.ports.sessionStore.getSession(sessionId)
    if (!current || current.projectPath !== session.projectPath || current.worktree || current.enteredWorktree || this.busy(sessionId)) {
      return { ok: false, reason: 'busy' }
    }
    mlog.info(`[${sessionId.slice(0, 8)}] moves to the new worktree ${res.worktree.name}${copy ? ', the changes copied' : ''}`)
    return { ok: true, worktree: res.worktree, session: this.follow(current, res.worktree) }
  }

  private follow(current: Session, worktree: ProjectWorktree): Session {
    const sessionId = current.id
    this.host.engine.evictParked(sessionId)
    if (current.agentSessionId && !this.ports.transcripts.moveTranscript(current.projectPath, worktree.path, current.agentSessionId))
      mlog.warn(`[${sessionId.slice(0, 8)}] transcript stays where it was; resume finds it by id`)
    const base = this.ports.worktreeMetaStore.getWorktreeMeta(worktree.path)?.base ?? ''
    const own = { path: worktree.path, name: worktree.name, branch: worktree.branch, base, createdBranch: true }
    const moved: Session = { ...current, worktree: own, movedFolder: current.projectPath }
    delete moved.groupId
    this.ports.sessionStore.upsertSession(moved)
    void this.host.worktrees.locks.sync(current.projectId, current.projectPath)
    return moved
  }

  private heldBy(session: Session, copy: boolean): Exclude<MoveToWorktreeResult, { ok: true }> | undefined {
    if (this.busy(session.id)) return { ok: false, reason: 'busy' }
    const other = copy ? undefined : this.ports.sessionStore.listAllSessions().find((s) => sharesFolder(s, session) && this.busy(s.id))
    return other && { ok: false, reason: 'shared', by: other.id }
  }

  private busy(sessionId: string): boolean {
    return this.host.engine.isRunning(sessionId) || atWork(this.host.engine.parkedRun(sessionId)) || this.host.engine.backgroundAgents(sessionId) > 0
  }
}
