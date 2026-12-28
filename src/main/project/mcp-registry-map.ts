// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { McpCatalogEntry, McpCatalogInput } from '@shared/protocol'

interface RegistryInput {
  name?: string
  description?: string
  isRequired?: boolean
  isSecret?: boolean
  value?: string
  default?: string
  variables?: RegistryVariables
  type?: string
  valueHint?: string
}

type RegistryVariables = Record<string, RegistryInput>

interface RegistryRemote {
  type: string
  url: string
  variables?: RegistryVariables
  headers?: RegistryInput[]
}

interface RegistryPackage {
  registryType: string
  identifier: string
  version?: string
  transport?: { type?: string }
  runtimeArguments?: RegistryInput[]
  packageArguments?: RegistryInput[]
  environmentVariables?: RegistryInput[]
}

export interface RegistryServer {
  name: string
  title?: string
  description?: string
  version?: string
  websiteUrl?: string
  repository?: { url?: string }
  remotes?: RegistryRemote[]
  packages?: RegistryPackage[]
}

export interface RegistryItem {
  server: RegistryServer
  _meta?: Record<string, { status?: string } | undefined>
}

const OFFICIAL = 'io.modelcontextprotocol.registry/official'

export const isActive = (item: RegistryItem): boolean => item._meta?.[OFFICIAL]?.status === 'active'

export function publisherLabel(name: string): string {
  const ns = name.split('/')[0] ?? name
  if (ns.startsWith('io.github.')) return `github.com/${ns.slice('io.github.'.length)}`
  return ns.split('.').reverse().join('.')
}

const GENERIC = /^(mcp|server|mcp-server)$/i

export function displayName(s: RegistryServer): string {
  if (s.title?.trim()) return s.title.trim()
  const [ns = '', last = ns] = s.name.split('/')
  if (!GENERIC.test(last)) return last
  const labels = ns.split('.')
  const org = (ns.startsWith('io.github.') ? labels[2] : labels[1]) ?? ''
  return org ? org.charAt(0).toUpperCase() + org.slice(1) : last
}

export function serverKey(display: string): string {
  const slug = display
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const short = slug.replace(/^mcp-/, '').replace(/(-mcp)?(-server)?$/, '')
  return short || slug || 'server'
}

const PLACEHOLDER = /(?<!\$)\{([\w.-]+)\}/g

const placeholdersIn = (text: string): string[] => text.match(PLACEHOLDER) ?? []

const given = (i?: RegistryInput): string => [i?.value, i?.default].map((v) => String(v ?? '')).find((v) => v.trim()) ?? ''

const expand = (text: string, variables?: RegistryVariables): string =>
  text.replace(PLACEHOLDER, (hole, name: string) => given(variables?.[name]) || hole)

const placeholderFor = (a: RegistryInput): string =>
  `{${(a.valueHint || a.name || '').replace(/^-+/, '').replace(/[^\w.-]+/g, '_') || 'value'}}`

function commandArgs(list: RegistryInput[] = []): string[] {
  return list.flatMap((a) => {
    const flag = a.type === 'named' && a.name ? [a.name] : []
    if (a.isRequired) return [...flag, expand(given(a), a.variables) || placeholderFor(a)]
    const text = expand(a.value ?? '', a.variables)
    return text && !placeholdersIn(text).length ? [...flag, text] : []
  })
}

function asked(list: RegistryInput[] = []): McpCatalogInput[] {
  return list.flatMap((i) => {
    const value = expand(given(i), i.variables)
    const open = !value || placeholdersIn(value).length > 0
    return i.name && (i.isRequired || (i.isSecret && open)) ? [{ name: i.name, required: !!i.isRequired, value }] : []
  })
}

type Runnable = Pick<McpCatalogEntry, 'transport' | 'url' | 'command' | 'args' | 'inputs'>

function fromRemote(remotes: RegistryRemote[] = [], type: 'streamable-http' | 'sse'): Runnable | null {
  const r = remotes.find((x) => x.type === type)
  if (!r) return null
  return { transport: r.type === 'sse' ? 'sse' : 'http', url: expand(r.url, r.variables), inputs: asked(r.headers) }
}

function launcher(p: RegistryPackage, runtime: string[], env: string[]): { command: string; args: string[] } | null {
  const at = (sep: string): string => (p.version ? `${p.identifier}${sep}${p.version}` : p.identifier)
  if (p.registryType === 'npm') return { command: 'npx', args: ['-y', at('@')] }
  if (p.registryType === 'pypi') return { command: 'uvx', args: [at('==')] }
  const pass = env.flatMap((name) => ['-e', name])
  if (p.registryType === 'oci') return { command: 'docker', args: ['run', '-i', '--rm', ...pass, ...runtime, p.identifier] }
  return null
}

function fromPackage(packages: RegistryPackage[] = []): Runnable | null {
  for (const p of packages) {
    if ((p.transport?.type ?? 'stdio') !== 'stdio') continue
    const runtime = p.registryType === 'oci' ? commandArgs(p.runtimeArguments) : []
    const inputs = asked(p.environmentVariables)
    const run = launcher(p, runtime, inputs.map((i) => i.name))
    if (!run) continue
    return { transport: 'stdio', command: run.command, args: [...run.args, ...commandArgs(p.packageArguments)], inputs }
  }
  return null
}

export function toCatalogEntry(s: RegistryServer): McpCatalogEntry | null {
  const run = fromRemote(s.remotes, 'streamable-http') ?? fromPackage(s.packages) ?? fromRemote(s.remotes, 'sse')
  if (!run) return null
  const name = displayName(s)
  const link = s.websiteUrl || s.repository?.url
  const texts = [run.url ?? '', ...(run.args ?? []), ...run.inputs.map((i) => i.value)]
  const placeholders = [...new Set(texts.flatMap(placeholdersIn))]
  return {
    id: s.name,
    key: serverKey(name),
    name,
    publisher: publisherLabel(s.name),
    desc: s.description ?? '',
    version: s.version ?? '',
    ...(link ? { link } : {}),
    ...run,
    placeholders,
    needsInput: placeholders.length > 0 || run.inputs.some((i) => !i.value)
  }
}
