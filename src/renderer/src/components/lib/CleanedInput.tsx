// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useState, type InputHTMLAttributes, type Ref } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  ref?: Ref<HTMLInputElement>
  value: string
  onText: (typed: string) => void
}

export function CleanedInput({ value, onText, ...rest }: Props) {
  const [composing, setComposing] = useState<string | null>(null)
  return (
    <input
      {...rest}
      value={composing ?? value}
      onCompositionStart={(e) => setComposing(e.currentTarget.value)}
      onCompositionEnd={() => setComposing(null)}
      onChange={(e) => {
        if (composing !== null) setComposing(e.target.value)
        onText(e.target.value)
      }}
    />
  )
}
