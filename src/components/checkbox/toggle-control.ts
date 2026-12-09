// チェックボックス・スイッチ共通の状態とフォーム連携（元の base/toggle-control.ts に当たる。公開 API ではない）。
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
  type Ref,
} from 'react'
import { useFieldControl } from '../../internal/field-context'
import { useFormReset, useMergedRef } from '../../internal/form-helpers'

export interface ToggleControlOptions {
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void
  onInvalid?: (event: FormEvent<HTMLInputElement>) => void
  ref?: Ref<HTMLInputElement>
  id?: string
  required?: boolean
  invalid?: boolean
  describedBy?: string
}

/**
 * checked の制御/非制御、Field との連携（id・aria-*・触れた後の検証メッセージ）、フォームの reset をまとめる。
 *
 * 非制御のときは、ネイティブの input も非制御（defaultChecked）にする。
 * そうすると `form.reset()` でネイティブの状態が初期値に戻り、内部の状態もそれに合わせ直せる。
 */
export function useToggleControl(options: ToggleControlOptions) {
  const controlled = options.checked !== undefined
  const [inner, setInner] = useState(options.defaultChecked ?? false)
  const checked = controlled ? Boolean(options.checked) : inner
  const elRef = useRef<HTMLInputElement | null>(null)
  const ref = useMergedRef(elRef, options.ref)
  const field = useFieldControl({
    id: options.id,
    required: options.required,
    describedBy: options.describedBy,
    invalid: options.invalid,
    missing: 'check',
  })

  // 最初・制御された値の変化・Field の validate の差し替えのたびに検証し直す（表示は触れた後だけ）。
  // field.onValueChange は validate が変わると作り直される
  const { onValueChange: evaluate } = field
  useEffect(() => {
    const el = elRef.current
    if (el) evaluate(el, el.checked)
  }, [evaluate, options.checked])

  useFormReset(elRef, (el) => el.form, controlled ? undefined : (el) => setInner(el.checked))

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.currentTarget.checked
    if (!controlled) setInner(next)
    field.onValueChange(event.currentTarget, next)
    options.onChange?.(next, event)
  }
  const onBlur = (event: FocusEvent<HTMLInputElement>) => {
    field.onBlur(event)
    options.onBlur?.(event)
  }
  const onInvalid = (event: FormEvent<HTMLInputElement>) => {
    field.onInvalid(event)
    options.onInvalid?.(event)
  }

  return {
    checked,
    elRef,
    invalid: field.invalid,
    /** ネイティブの input にそのまま渡す属性 */
    inputProps: {
      ...field.controlProps,
      ref,
      ...(controlled ? { checked } : { defaultChecked: options.defaultChecked ?? false }),
      onChange,
      onBlur,
      onInvalid,
    },
  }
}
