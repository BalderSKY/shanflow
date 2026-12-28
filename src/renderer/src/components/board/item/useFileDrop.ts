// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useEffectEvent, useState, type RefObject } from 'react'
import { collectFiles } from '../../composer/collectFiles'

const holdsFiles = (e: DragEvent): boolean => !!e.dataTransfer?.types.includes('Files')

export function useFileDrop(inside: RefObject<HTMLElement | null>, onFiles: (files: File[]) => void): boolean {
  const [over, setOver] = useState(false)
  const take = useEffectEvent(onFiles)
  useEffect(() => {
    const box = inside.current!.closest<HTMLElement>('.bdi-box')!
    const onOver = (e: DragEvent): void => {
      if (!holdsFiles(e)) return
      e.preventDefault()
      setOver(true)
    }
    const onLeave = (e: DragEvent): void => {
      if (!box.contains(e.relatedTarget as Node | null)) setOver(false)
    }
    const onDrop = (e: DragEvent): void => {
      if (!holdsFiles(e)) return
      e.preventDefault()
      setOver(false)
      take(collectFiles(e.dataTransfer!))
    }
    box.addEventListener('dragover', onOver)
    box.addEventListener('dragleave', onLeave)
    box.addEventListener('drop', onDrop)
    return () => {
      box.removeEventListener('dragover', onOver)
      box.removeEventListener('dragleave', onLeave)
      box.removeEventListener('drop', onDrop)
    }
  }, [inside])
  return over
}
