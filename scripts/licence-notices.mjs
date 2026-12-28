#!/usr/bin/env node
// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listedPackages, packedPackages } from './notices/shipped.mjs'

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const NOTICES = join(APP, 'build', 'THIRD-PARTY-NOTICES.txt')
const RECORDED = join(APP, '.cache', 'bundled-packages.json')
const BEGIN = '=== BEGIN GENERATED DEPENDENCY NOTICES (scripts/licence-notices.mjs) ==='
const END = '=== END GENERATED DEPENDENCY NOTICES ==='

const BUILD_HELPERS = ['vite', 'electron-vite']

const TEXT_FROM = [
  [/^@anthropic-ai\/claude-agent-sdk-/, 'node_modules/@anthropic-ai/claude-agent-sdk-darwin-arm64/LICENSE.md'],
  [/^@transcribe-cpp\//, 'node_modules/@transcribe-cpp/darwin-arm64-metal/licenses/LICENSE'],
  [/^@koromix\/koffi-/, 'node_modules/koffi/LICENSE.txt'],
  [/^@xterm\/headless$/, 'node_modules/@xterm/xterm/LICENSE'],
  [/^saxes$/, 'scripts/notices/licences/saxes.txt']
]

const PERMISSIVE = new Set([
  'MIT',
  'MIT-0',
  'ISC',
  'BSD-2-Clause',
  'BSD-3-Clause',
  '0BSD',
  'Apache-2.0',
  'Unlicense',
  'CC0-1.0',
  'OFL-1.1',
  'Python-2.0',
  'BlueOak-1.0.0',
  'Unicode-3.0'
])
const LICENCE_FILE = /^(licen[sc]e|copying|notice)([-.].*)?(\.(md|txt))?$/i

const ACKNOWLEDGED = {
  '@anthropic-ai/claude-agent-sdk':
    'Anthropic PBC, all rights reserved; redistributed under Anthropic’s legal agreements. Reviewed 2026-11-25.'
}
const acknowledged = (name) => Object.keys(ACKNOWLEDGED).find((k) => name === k || name.startsWith(`${k}-`))

const SNIFF = [
  [/the mit license/i, 'MIT'],
  [/permission to use, copy, modify, and\/or distribute/i, 'ISC'],
  [/apache license\s*\n?\s*version 2\.0/i, 'Apache-2.0'],
  [/redistribution and use in source and binary forms.*3\. neither the name/is, 'BSD-3-Clause'],
  [/redistribution and use in source and binary forms/i, 'BSD-2-Clause'],
  [/sil open font license/i, 'OFL-1.1']
]

function licenceId(pkg) {
  if (typeof pkg.license === 'string') return pkg.license
  if (pkg.license?.type) return pkg.license.type
  if (Array.isArray(pkg.licenses)) return pkg.licenses.map((l) => l.type || l).join(' OR ')
  return ''
}

function licenceText(name, dir) {
  const file = existsSync(dir) && readdirSync(dir).find((f) => LICENCE_FILE.test(f) && statSync(join(dir, f)).isFile())
  const path = file ? join(dir, file) : TEXT_FROM.find(([re]) => re.test(name))?.[1]
  if (!path) return ''
  return readFileSync(resolve(APP, path), 'utf8').replace(/\r\n/g, '\n').split('\n# Licenses of bundled dependencies')[0].trim()
}

function copyrightLines(text, pkg) {
  const lines = text.split('\n').filter((l) => /copyright\s+(\(c\)|©|\d{4})/i.test(l))
  if (lines.length) return [...new Set(lines.map((l) => l.replace(/^[\s*/#-]+/, '').trim()))]
  const who = pkg.author?.name || (typeof pkg.author === 'string' ? pkg.author : '')
  return who ? [`Copyright (c) ${who}`] : []
}

const shape = (text) =>
  text
    .split('\n')
    .filter((l) => !/copyright\s+(\(c\)|©|\d{4})/i.test(l) && !/^\s*all rights reserved/i.test(l))
    .join('\n')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const key = (p) => `${p.name}@${p.version}`

function shipped() {
  if (!existsSync(RECORDED)) throw new Error('no record of what the build bundles: run npm run build:dev first')
  const lock = readJson(join(APP, 'package-lock.json'))
  const helpers = BUILD_HELPERS.map((name) => ({ name, path: `node_modules/${name}`, version: lock.packages[`node_modules/${name}`].version }))
  const all = [...packedPackages(lock), ...readJson(RECORDED), ...helpers, ...readJson(join(APP, 'scripts', 'notices', 'parts.json'))]
  const licences = new Map(all.map((p) => [key(p), lock.packages[p.path]?.license]))
  return [...new Map(all.map((p) => [key(p), { licence: licences.get(key(p)), ...p }])).values()].sort((a, b) => (key(a) < key(b) ? -1 : 1))
}

function collect() {
  const packages = []
  const review = []
  const notes = []
  for (const { name, version, path, licence, url: partUrl, text: partText } of shipped()) {
    const dir = path && join(APP, path)
    const pkg = dir && existsSync(dir) ? readJson(join(dir, 'package.json')) : { license: licence, homepage: partUrl }
    const text = partText ? readFileSync(join(APP, partText), 'utf8').trim() : licenceText(name, dir)
    const sniffed = text && SNIFF.find(([re]) => re.test(text))
    const id = licenceId(pkg) || (sniffed ? `${sniffed[1]} (read from the licence file)` : '')
    const url = pkg.homepage || (typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url) || ''
    const entry = { name, version, id, text, url: url.replace(/^git\+|\.git$/g, '') }
    entry.copyrights = copyrightLines(text, pkg)
    packages.push(entry)

    const own = acknowledged(name)
    const permissive = id
      .split(/\s+(?:OR|AND)\s+|[()]/)
      .filter(Boolean)
      .some((t) => PERMISSIVE.has(t.replace(/\(.*/, '').trim()))
    if (own) notes.push(`${name}@${version}: ${ACKNOWLEDGED[own]}`)
    else if (!id) review.push(`${name}@${version}: no licence field and no licence file`)
    else if (!permissive) review.push(`${name}@${version}: licence "${id}" is not permissive and not acknowledged`)
    else if (!text) notes.push(`${name}@${version}: declares ${id} but ships no licence file to quote`)
  }
  return { packages, review, notes }
}

function render(packages) {
  const groups = new Map()
  for (const p of packages) {
    const key = `${p.id}\u0000${shape(p.text)}`
    if (!groups.has(key)) groups.set(key, { id: p.id, text: p.text, members: [] })
    groups.get(key).members.push(p)
  }
  const ordered = [...groups.values()].sort((a, b) => b.members.length - a.members.length || a.id.localeCompare(b.id))

  const out = [
    BEGIN,
    '',
    `Generated from the lock file and the build; ${packages.length} packages ship inside this application.`,
    'Each block lists the packages under one licence, their copyright notices, then that licence in full.',
    ''
  ]
  for (const g of ordered) {
    out.push('-'.repeat(78), `${g.id} — ${g.members.length} package${g.members.length === 1 ? '' : 's'}`, '')
    for (const m of g.members) out.push(`  ${m.name} ${m.version}${m.url ? `  ${m.url}` : ''}`)
    const notices = [...new Set(g.members.flatMap((m) => m.copyrights))].sort()
    if (notices.length) out.push('', ...notices.map((c) => `  ${c}`))
    out.push('', g.text || `  (no licence file in the package; declared ${g.id})`, '')
  }
  out.push(END)
  return out.join('\n')
}

function differences() {
  const ships = new Set(shipped().map(key))
  const listed = new Set(listedPackages(readFileSync(NOTICES, 'utf8')).map(key))
  return [
    ...[...ships].filter((p) => !listed.has(p)).map((p) => `${p} ships and is not listed`),
    ...[...listed].filter((p) => !ships.has(p)).map((p) => `${p} is listed and does not ship`)
  ]
}

if (process.argv.includes('--check')) {
  const wrong = differences()
  if (wrong.length) {
    console.error(`build/THIRD-PARTY-NOTICES.txt is out of date (npm run notices:write):\n  ${wrong.join('\n  ')}`)
    process.exit(1)
  }
  console.log('build/THIRD-PARTY-NOTICES.txt lists every package that ships')
  process.exit(0)
}

const { packages, review, notes } = collect()
const block = render(packages)

if (process.argv.includes('--write')) {
  const current = readFileSync(NOTICES, 'utf8')
  const at = current.indexOf(BEGIN)
  const head = at >= 0 ? current.slice(0, at) : current.replace(/\s*$/, '\n\n')
  writeFileSync(NOTICES, `${head}${block}\n`)
  console.log(`wrote ${packages.length} packages into build/THIRD-PARTY-NOTICES.txt`)
} else {
  console.log(`${packages.length} shipped packages; ${new Set(packages.map((p) => p.id)).size} distinct licence ids`)
  console.log(`generated block would be ${(block.length / 1024).toFixed(0)} KB`)
}

if (notes.length) console.log(`\nnotes (${notes.length}):\n  ${notes.join('\n  ')}`)
if (review.length) {
  console.error(`\nNEEDS REVIEW (${review.length}):\n  ${review.join('\n  ')}`)
  process.exit(1)
}
console.log('\nevery shipped package is permissive or acknowledged')
