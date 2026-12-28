// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
const TARGETS = [
  { os: 'darwin', cpu: 'arm64' },
  { os: 'win32', cpu: 'x64' }
]

const allows = (list, value) => !list || (list.includes(value) || list.some((v) => v[0] === '!')) && !list.includes(`!${value}`)
const ships = (pkg) => TARGETS.some((t) => allows(pkg.os, t.os) && allows(pkg.cpu, t.cpu))
const nameOf = (path) => path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length)

function resolvePath(packages, from, name) {
  for (let at = from; ; at = at.slice(0, Math.max(0, at.lastIndexOf('/node_modules/')))) {
    const path = `${at ? `${at}/` : ''}node_modules/${name}`
    if (packages[path]) return path
    if (!at) return undefined
  }
}

export function packedPackages({ packages }) {
  const found = new Set()
  const visit = (from) => {
    const { dependencies, optionalDependencies } = packages[from]
    for (const name of Object.keys({ ...dependencies, ...optionalDependencies })) {
      const path = resolvePath(packages, from, name)
      if (!path || found.has(path) || !ships(packages[path])) continue
      found.add(path)
      visit(path)
    }
  }
  visit('')
  return [...found].map((path) => ({ name: nameOf(path), version: packages[path].version, path }))
}

export function listedPackages(notices) {
  const line = /^ {2}((?:@[\w.-]+\/)?[\w./-]+) (\d+\.\d+\.\d+\S*)(?: {2}\S+)?$/gm
  const generated = notices.slice(Math.max(0, notices.indexOf('=== BEGIN GENERATED')))
  return [...generated.matchAll(line)].map(([, name, version]) => ({ name, version }))
}
