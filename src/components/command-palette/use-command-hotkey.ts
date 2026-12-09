// 文書全体のショートカットでパレットを開閉する（`hotkey` を付けたときだけ）。
import { useEffect, useRef, type RefObject } from 'react'
import { isEditableTarget, matchesHotkey, parseHotkey } from './hotkey'

export function useCommandHotkey(
  hotkey: string | undefined,
  dialogRef: RefObject<HTMLElement | null>,
  onToggle: () => void,
): void {
  const toggle = useRef(onToggle)
  toggle.current = onToggle

  useEffect(() => {
    const hk = parseHotkey(hotkey)
    if (!hk) return
    const onKeydown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !matchesHotkey(e, hk)) return
      const dialog = dialogRef.current
      const inside = !!dialog && e.composedPath().includes(dialog)
      // ほかの入力欄の中では奪わない（このパレットの入力欄なら閉じる）
      if (!inside && isEditableTarget(e)) return
      e.preventDefault()
      toggle.current()
    }
    document.addEventListener('keydown', onKeydown)
    return () => document.removeEventListener('keydown', onKeydown)
  }, [hotkey, dialogRef])
}
