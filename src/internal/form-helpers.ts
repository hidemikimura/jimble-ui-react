// チェックボックス・スイッチ・ラジオで共有する小さな道具（公開 API ではない）。
import { useCallback, useEffect, useRef, type Ref, type RefCallback, type RefObject } from 'react'

/** 複数の ref（利用者の ref と内部の ref）を 1 つの callback ref にまとめる */
export function useMergedRef<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return useCallback(
    (el: T | null) => {
      for (const ref of refs) {
        if (typeof ref === 'function') ref(el)
        else if (ref) (ref as RefObject<T | null>).current = el
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    refs,
  )
}

/**
 * 要素が属するフォームの reset を受け取る。ネイティブの値がリセットされた後（次のタスク）に呼ぶ。
 * 非制御のとき、内部の状態をネイティブの状態に合わせ直すために使う。`onReset` が undefined なら何もしない。
 */
export function useFormReset<T extends HTMLElement>(
  elRef: RefObject<T | null>,
  findForm: (el: T) => HTMLFormElement | null,
  onReset: ((el: T) => void) | undefined,
): void {
  const callback = useRef(onReset)
  callback.current = onReset
  const enabled = onReset !== undefined
  useEffect(() => {
    const el = elRef.current
    const form = el ? findForm(el) : null
    if (!enabled || !el || !form) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const handle = () => {
      timer = setTimeout(() => callback.current?.(el), 0)
    }
    form.addEventListener('reset', handle)
    return () => {
      form.removeEventListener('reset', handle)
      clearTimeout(timer)
    }
    // findForm は描画ごとに変わってよい（初回の要素とフォームで登録する）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elRef, enabled])
}
