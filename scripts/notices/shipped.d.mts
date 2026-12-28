// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
export interface Lock {
  packages: Record<string, LockedPackage>
}
export interface LockedPackage {
  version?: string
  os?: string[]
  cpu?: string[]
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}
export function packedPackages(lock: Lock): { name: string; version: string; path: string }[]
export function listedPackages(notices: string): { name: string; version: string }[]
