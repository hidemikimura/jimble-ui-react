// DateInput の検証とフォーム（reset）の連携。公開 API ではない。
import { useEffect, useMemo, useRef, type FormEvent, type RefObject } from 'react'
import type { useFieldControl } from '../../internal/field-context'

/**
 * 検証メッセージを計算するための「見かけの要素」。useFieldControl は Field の validate の結果を
 * setCustomValidity で書き込むので、部品自身のメッセージ（書式・範囲）と別に持ち、部品のものを優先する。
 */
function createValidationView(own: { current: string }, fromField: { current: string }): HTMLSelectElement {
  const message = () => own.current || fromField.current
  return {
    setCustomValidity: (m: string) => {
      fromField.current = m
    },
    get validity() {
      return { valid: !message(), customError: !!message() }
    },
    get validationMessage() {
      return message()
    },
  } as unknown as HTMLSelectElement
}

export interface UseDateFormOptions {
  fieldCtl: ReturnType<typeof useFieldControl>
  /** 検証を担う、視覚的に隠した要素 */
  carrierRef: RefObject<HTMLSelectElement | null>
  /** 部品自身の検証メッセージ（空なら問題なし） */
  ownMessage: string
  value: string
  defaultValue: string
  form: string | undefined
  reset: (initial: string) => void
}

/**
 * 検証メッセージを Field と隠した要素（setCustomValidity）へ反映し、フォームの reset を受け取る。
 * フォーカスを受けるのは入力欄、検証するのは隠した要素なので、触れたときは touchNow を呼ぶ。
 */
export function useDateForm(options: UseDateFormOptions) {
  const { fieldCtl, carrierRef, ownMessage, value, form, reset } = options
  const ownRef = useRef(ownMessage)
  ownRef.current = ownMessage
  const fieldMessageRef = useRef('')
  const validationView = useMemo(() => createValidationView(ownRef, fieldMessageRef), [])
  const syncCarrier = () => carrierRef.current?.setCustomValidity(ownRef.current || fieldMessageRef.current)

  const { onValueChange: reportValue, touch } = fieldCtl
  useEffect(() => {
    reportValue(validationView, value)
    carrierRef.current?.setCustomValidity(ownMessage || fieldMessageRef.current)
  }, [ownMessage, value, reportValue, validationView, carrierRef])

  const touchNow = () => {
    touch(validationView, value)
    syncCarrier()
  }

  const defaultValueRef = useRef(options.defaultValue)
  defaultValueRef.current = options.defaultValue
  useEffect(() => {
    const formEl = carrierRef.current?.form
    if (!formEl) return
    const onReset = () => reset(defaultValueRef.current)
    formEl.addEventListener('reset', onReset)
    return () => formEl.removeEventListener('reset', onReset)
  }, [reset, form, carrierRef])

  const handleCarrierInvalid = (event: FormEvent<HTMLSelectElement>) => {
    // ブラウザ標準の吹き出しの代わりに、Field のエラーとして表示する
    if (fieldCtl.field) event.preventDefault()
    touchNow()
  }

  return { touchNow, handleCarrierInvalid }
}
