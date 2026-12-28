// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { sessionRoot, type PermissionRequest, type Session } from '@shared/protocol'
import { deleteTargets } from '../../delete-paths'
import type { HoldsRepo } from '../../nested-repo'
import { redFolders, redScope } from '../../red-scope'
import { needsConfirm } from '../../tool-danger'
import type { PermissionRequestArgs } from './permission-decision'

export type Place = Pick<Session, 'projectPath' | 'worktree' | 'enteredWorktree'>

export interface RedCard {
  facts: Pick<PermissionRequest, 'canTurn' | 'canSession' | 'coversDeletes' | 'switchesToAcceptEdits'>
  grant?: string
  coveredBy: string[]
}

export const folderNoun = (place: Place): 'project' | 'worktree' => (sessionRoot(place) === place.projectPath ? 'project' : 'worktree')

const outside = ({ outsideSandbox, approval }: PermissionRequestArgs): boolean => (outsideSandbox ?? approval?.outsideSandbox) === true

function exactGrant(args: PermissionRequestArgs, root: string): string {
  const { toolName, input, cwd, deletes, approval } = args
  if (typeof input.command === 'string') return JSON.stringify([root, toolName, input.command, cwd, outside(args)])
  const files = approval?.files?.map((f) => [f.path, f.changeType])
  return JSON.stringify([root, toolName, input, deletes, cwd, approval?.cwd, approval?.grantRoot, files])
}

const acceptEditsRunsIt = ({ toolName, approval, outsideSandbox }: PermissionRequestArgs): boolean =>
  toolName === 'Bash' && approval === undefined && !outsideSandbox

export function redCard(args: PermissionRequestArgs, place: Place, inClaudeAsk: boolean, holdsRepo: HoldsRepo): RedCard | undefined {
  const { danger } = args
  if (danger === undefined || !needsConfirm(danger)) return undefined
  const root = sessionRoot(place)
  const scope = redScope({ ...args, danger }, redFolders(root, place.projectPath), holdsRepo, inClaudeAsk && acceptEditsRunsIt(args))
  if (scope === 'never') return { facts: { canTurn: false, canSession: false }, coveredBy: [] }
  const facts = { canTurn: false, canSession: true }
  const exact = exactGrant(args, root)
  if (scope === 'exact') return { facts, grant: exact, coveredBy: [exact] }
  const deletes = JSON.stringify(['deletes', root, outside(args)])
  const coversDeletes = folderNoun(place)
  if (scope === 'folder') return { facts: { ...facts, coversDeletes }, grant: deletes, coveredBy: [deletes, exact] }
  const inFull = deleteTargets(String(args.input.command)) !== undefined
  return { facts: { ...facts, coversDeletes, switchesToAcceptEdits: true }, grant: exact, coveredBy: inFull ? [deletes, exact] : [exact] }
}
