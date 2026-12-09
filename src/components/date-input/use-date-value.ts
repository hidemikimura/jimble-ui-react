// DateInput の値の状態（公開 API ではない）。
// 値（ISO 文字列）は制御/非制御の両方。内部では日付・時刻を Draft で持ち、入力中の文字は typedText に持つ。
import { useCallback, useRef, useState } from 'react'
import { useControllableState } from '../../internal/use-controllable'
import { draftToValue, emptyDraft, formatDraft, parseValue, type DateMode, type Draft } from './date-input-model'

export interface UseDateValueOptions {
  value: string | undefined
  defaultValue: string
  onValueChange?: (value: string) => void
  onValueCommit?: (value: string) => void
  mode: DateMode
  locale: string
}

export function useDateValue(options: UseDateValueOptions) {
  const { mode, locale } = options
  const [value, setValue] = useControllableState(options.value, options.defaultValue, options.onValueChange)
  const [draft, setDraftState] = useState<Draft>(() => parseValue(value, mode, emptyDraft()))
  // 入力中の文字（null なら Draft を言語の書式で表示する。言語が変わっても追従する）
  const [typedText, setTypedText] = useState<string | null>(null)
  // 最後に Draft と合わせた値。外から値が変わったら（制御）、Draft を作り直す
  const [synced, setSynced] = useState(value)
  const draftRef = useRef(draft)
  const committedRef = useRef(value)
  const callbacks = useRef(options)
  callbacks.current = options

  if (value !== synced) {
    const next = parseValue(value, mode, draftRef.current)
    draftRef.current = next
    committedRef.current = value
    setSynced(value)
    setDraftState(next)
    setTypedText(null)
  }

  /** Draft を変える。値が変われば onValueChange を呼ぶ（元の input イベント） */
  const apply = useCallback(
    (next: Draft, typed: string | null = null) => {
      const before = draftToValue(draftRef.current, mode)
      draftRef.current = next
      setDraftState(next)
      setTypedText(typed)
      const after = draftToValue(next, mode)
      if (after !== before) {
        setSynced(after)
        setValue(after)
      }
    },
    [mode, setValue],
  )

  /** 確定した値が変わっていたら onValueCommit を呼ぶ（元の change イベント） */
  const commit = useCallback(() => {
    const v = draftToValue(draftRef.current, mode)
    if (v === committedRef.current) return
    committedRef.current = v
    callbacks.current.onValueCommit?.(v)
  }, [mode])

  /** 入力を確定する（blur・Enter）。有効な値は正規の書式に整える */
  const settle = useCallback(() => {
    if (draftRef.current.start) setTypedText(null)
    commit()
  }, [commit])

  /** フォームの reset: 初期値に戻す（時刻も既定に戻す） */
  const reset = useCallback(
    (initial: string) => {
      const before = draftToValue(draftRef.current, mode)
      const next = parseValue(initial, mode, emptyDraft())
      const after = draftToValue(next, mode)
      draftRef.current = next
      committedRef.current = after
      setDraftState(next)
      setTypedText(null)
      if (after !== before) {
        setSynced(after)
        setValue(after)
      }
    },
    [mode, setValue],
  )

  const currentValue = draftToValue(draft, mode)
  const text = typedText ?? formatDraft(draft, locale, mode)
  return { value: currentValue, draft, draftRef, text, apply, commit, settle, reset }
}
