// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { AgentEngine, TaskEndStatus, WakeKind, WakeTask } from '@shared/protocol'
import type { CommandEnd } from '../ports'
import { ENGINE_NAME, ENGINE_NAMES_RE, engineByName } from '@shared/engines'

const ON_ENGINE = new RegExp(`" on (${ENGINE_NAMES_RE}) (?:completed|failed|was stopped)$`)

const COMMAND_TITLE = /^Background command "(.+)" \w/
const QUOTED_TITLE = /"(.+?)"(?=\s|$)/
const TASK_ID_LIST = /\. Task ids: .*$/

function kindOf(summary: string): WakeKind {
  const lead = summary.split('"', 1)[0]!
  if (/workflow/i.test(lead)) return 'workflow'
  return /\bagent\b/i.test(lead) ? 'agent' : 'command'
}

const endStatus = (raw: string): TaskEndStatus =>
  raw === 'failed' ? 'failed' : raw === 'stopped' || raw === 'killed' ? 'stopped' : 'completed'

export function wakeTask(f: {
  taskId: string
  toolUseId?: string | undefined
  status: string
  summary: string
  durationMs?: number | undefined
  phases?: number | undefined
  agents?: number | undefined
}): WakeTask {
  return {
    taskId: f.taskId,
    ...(f.toolUseId ? { toolUseId: f.toolUseId } : {}),
    kind: kindOf(f.summary),
    title: (COMMAND_TITLE.exec(f.summary) ?? QUOTED_TITLE.exec(f.summary))?.[1] ?? f.summary.replace(TASK_ID_LIST, ''),
    status: endStatus(f.status),
    ...(f.durationMs !== undefined ? { durationMs: f.durationMs } : {}),
    ...(f.phases ? { phases: f.phases } : {}),
    ...(f.agents ? { agents: f.agents } : {}),
    ...engineOf(f.summary)
  }
}

function engineOf(summary: string): Pick<WakeTask, 'engine'> {
  const name = ON_ENGINE.exec(summary)?.[1]
  return name ? { engine: engineByName(name) ?? 'claude' } : {}
}

const tag = (block: string, name: string): string | undefined =>
  new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(block)?.[1]?.trim()

export function wakeTasksFromText(text: string): WakeTask[] {
  return text
    .split('<task-notification>')
    .slice(1)
    .map((block) => {
      const head = block.split('<result>', 1)[0]!
      const ms = Number(tag(block, 'duration_ms'))
      const agents = Number(tag(block, 'agent_count'))
      return wakeTask({
        taskId: tag(head, 'task-id') ?? '',
        toolUseId: tag(head, 'tool-use-id'),
        status: tag(head, 'status') ?? '',
        summary: tag(head, 'summary') ?? '',
        durationMs: Number.isFinite(ms) && ms > 0 ? ms : undefined,
        agents: Number.isFinite(agents) ? agents : undefined
      })
    })
}

const NOTIFICATION_OPEN = '<task-notification>'

export const isTaskNotification = (text: string): boolean => text.trimStart().startsWith(NOTIFICATION_OPEN)

const ENDED: Record<TaskEndStatus, string> = { completed: 'completed', failed: 'failed', stopped: 'was stopped' }

export interface AgentEnd {
  taskId: string
  title: string
  engine?: AgentEngine | undefined
  status: TaskEndStatus
  result: string
  durationMs: number
}

export function buildTaskNotification(end: AgentEnd): string {
  return [
    NOTIFICATION_OPEN,
    `<task-id>${end.taskId}</task-id>`,
    `<status>${end.status}</status>`,
    `<duration_ms>${end.durationMs}</duration_ms>`,
    `<summary>Agent "${end.title}"${end.engine ? ` on ${ENGINE_NAME[end.engine]}` : ''} ${ENDED[end.status]}</summary>`,
    `<result>${end.result}</result>`,
    '</task-notification>'
  ].join('\n')
}

const COMMAND_CHARS = 200
const OUTPUT_CHARS = 2_000
const COMMAND_NOTE =
  'This is an automatic note from ShanFlow, not a message from the user. You left this in the background, and your turn ended before you read the result. If nothing is left to do, you can simply end the turn.'

export const commandSummary = ({ command, status, exitCode }: Pick<CommandEnd, 'command' | 'status' | 'exitCode'>): string => {
  const line = command.trim().replace(/\s+/g, ' ')
  const name = line.length > COMMAND_CHARS ? `${line.slice(0, COMMAND_CHARS)}…` : line
  return `Background command "${name}" ${ENDED[status]}${exitCode ? ` with exit code ${exitCode}` : ''}`
}

export function buildCommandNotification(ends: CommandEnd[]): string {
  const blocks = ends.map((end) => {
    const output = end.output.trimEnd()
    return [
      NOTIFICATION_OPEN,
      `<task-id>${end.taskId}</task-id>`,
      `<tool-use-id>${end.taskId}</tool-use-id>`,
      `<status>${end.status}</status>`,
      `<duration_ms>${end.durationMs}</duration_ms>`,
      `<summary>${commandSummary(end)}</summary>`,
      `<result>${output.length > OUTPUT_CHARS ? `(the end of its output)\n${output.slice(-OUTPUT_CHARS)}` : output || '(no output)'}</result>`,
      '</task-notification>'
    ].join('\n')
  })
  return [...blocks, COMMAND_NOTE].join('\n')
}

export interface WorkflowEnd {
  taskId: string
  title: string
  status: TaskEndStatus
  result: string
  durationMs: number
  agents: number
}

export function buildWorkflowNotification(end: WorkflowEnd): string {
  return [
    NOTIFICATION_OPEN,
    `<task-id>${end.taskId}</task-id>`,
    `<tool-use-id>${end.taskId}</tool-use-id>`,
    `<status>${end.status}</status>`,
    `<duration_ms>${end.durationMs}</duration_ms>`,
    `<agent_count>${end.agents}</agent_count>`,
    `<summary>Workflow "${end.title}" ${ENDED[end.status]}</summary>`,
    `<result>${end.result}</result>`,
    '</task-notification>'
  ].join('\n')
}
