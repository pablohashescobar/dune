import type { KeyboardEvent } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  id?: string
}

/** A plain monospace textarea that inserts spaces on Tab instead of moving focus. */
export function CodeEditor({ value, onChange, id }: Props) {
  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Tab' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    const el = e.currentTarget
    const { selectionStart, selectionEnd } = el
    const indent = '    '
    const next = value.slice(0, selectionStart) + indent + value.slice(selectionEnd)
    onChange(next)
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = selectionStart + indent.length
    })
  }

  return (
    <textarea
      id={id}
      className="code-editor"
      value={value}
      spellCheck={false}
      autoCapitalize="off"
      autoComplete="off"
      autoCorrect="off"
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
    />
  )
}
