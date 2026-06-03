import { useCallback, useEffect, useRef } from 'react'

export function useAutoResizeTextarea(
  value: string,
  maxHeight: number,
) {
  const ref = useRef<HTMLTextAreaElement>(null)

  const resize = useCallback(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`
  }, [maxHeight])

  useEffect(() => {
    resize()
  }, [value, resize])

  return { ref, resize }
}
