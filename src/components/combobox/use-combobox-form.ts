// フォームとの連携（検証用の隠した select の同期・Field への報告・reset・触れた）。公開 API ではない。
import { useEffect, useLayoutEffect, useRef, type FocusEvent, type RefObject } from 'react'
import type { FieldValue } from '../../internal/field-context'

type Validate = (el: HTMLSelectElement, value?: FieldValue) => void

export interface UseComboboxFormOptions {
  values: readonly string[]
  multiple: boolean
  /** 属するフォームの id（変わったら reset の購読をやり直す） */
  form: string | undefined
  rootRef: RefObject<HTMLDivElement | null>
  /** useFieldControl の onValueChange / touch */
  reportValue: Validate
  touch: Validate
  /** フォームの reset で呼ぶ（既定値に戻す） */
  onReset: () => void
}

/**
 * フォーカスを受けるのは入力欄、検証するのは隠した select（required の valueMissing）。
 * 値が変わるたびに Field へ報告し、フォーカスが部品の外へ出たら「触れた」にする。
 */
export function useComboboxForm(options: UseComboboxFormOptions) {
  const { values, multiple, form, rootRef, reportValue, touch } = options
  const carrierRef = useRef<HTMLSelectElement>(null)
  const valuesRef = useRef(values)
  valuesRef.current = values
  const onResetRef = useRef(options.onReset)
  onResetRef.current = options.onReset
  const first = values[0] ?? ''
  const valuesKey = values.join('\u0001')
  const fieldValue = (): FieldValue => (multiple ? [...valuesRef.current] : (valuesRef.current[0] ?? ''))

  useLayoutEffect(() => {
    const carrier = carrierRef.current
    if (carrier && carrier.value !== first) carrier.value = first
  })

  useEffect(() => {
    const carrier = carrierRef.current
    if (carrier) reportValue(carrier, fieldValue())
    // 値が変わったときだけ報告する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valuesKey, multiple, reportValue])

  useEffect(() => {
    const formEl = carrierRef.current?.form
    if (!formEl) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const handleReset = () => {
      onResetRef.current()
      // reset の既定動作が検証用の select を初期状態へ戻した後に、現在値へ合わせ直す
      timer = setTimeout(() => {
        const carrier = carrierRef.current
        if (carrier) carrier.value = valuesRef.current[0] ?? ''
      }, 0)
    }
    formEl.addEventListener('reset', handleReset)
    return () => {
      formEl.removeEventListener('reset', handleReset)
      clearTimeout(timer)
    }
  }, [form])

  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    const carrier = carrierRef.current
    if (carrier) touch(carrier, fieldValue())
  }

  return { carrierRef, handleRootBlur, first }
}
