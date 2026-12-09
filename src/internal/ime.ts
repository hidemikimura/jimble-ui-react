import { useCallback, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react'

/**
 * IME の変換中を判定する（元の ImeController と同じ規則）。
 * `isComposing` に加え、Safari が compositionend の直後の Enter に付ける keyCode 229 と、
 * compositionend から次のタスクまでの間も「変換中」として扱う。
 *
 * 返り値の `handlers` を、キー入力を受ける要素（またはその祖先）に渡す。
 */
export function useIme() {
  const composing = useRef(false)
  const onCompositionStart = useCallback(() => {
    composing.current = true
  }, [])
  const onCompositionEnd = useCallback(() => {
    setTimeout(() => (composing.current = false), 0)
  }, [])
  const isComposing = useCallback(
    (event?: ReactKeyboardEvent | KeyboardEvent) => {
      if (composing.current) return true
      if (!event) return false
      const native = 'nativeEvent' in event ? event.nativeEvent : event
      return native.isComposing || native.keyCode === 229
    },
    [],
  )
  return { isComposing, handlers: { onCompositionStart, onCompositionEnd } }
}
