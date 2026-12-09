import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
} from 'react'
import { useTranslate } from '../i18n'
import { getValidationMessage, type ValidationContext } from './validation'

/** 検証に渡される値。テキスト・選択は文字列、チェックボックス・スイッチは真偽値、複数選択は文字列の配列 */
export type FieldValue = string | boolean | string[]
/** 検証の結果。空でない文字列ならエラーメッセージ。null・undefined・空文字・false は「問題なし」 */
export type FieldValidationResult = string | null | undefined | false | void
/** フィールド単位の独自の検証（同期）。値を受け取り、エラーメッセージ（または問題なし）を返す */
export type FieldValidator = (value: FieldValue) => FieldValidationResult

/**
 * Field が子のフォーム部品へ渡す情報。
 * light DOM なので、元の Web Components 版と違い ARIA の IDREF（aria-describedby など）をそのまま使える。
 */
export interface FieldContextValue {
  /** 最初に登録した部品の id（<label htmlFor> の対象） */
  controlId: string
  /** ラベル要素の id（ラベルが無ければ undefined） */
  labelId: string | undefined
  /** ヒント要素の id（ヒントが無ければ undefined） */
  hintId: string | undefined
  /** エラー要素の id（エラーを表示していなければ undefined） */
  errorId: string | undefined
  /** ラベルの文字列（role="switch" など、ネイティブのラベルを持たない部品が使う） */
  label: string
  /** 必須（Field の required） */
  required: boolean
  /** 明示されたエラー（Field の error）があるか。あれば部品を invalid 表示にする */
  explicitError: boolean
  /** エラーを表示しているか（明示 or 部品の検証メッセージ） */
  invalid: boolean
  /** 部品が自分の id を登録する。最初の 1 つが controlId になる。戻り値で解除 */
  register(id: string): () => void
  /** 部品が検証メッセージを報告する（触れた後だけ。空文字で取り消し） */
  report(id: string, message: string): void
  /** Field の独自検証（validate）を値に対して実行し、メッセージを返す */
  runValidator(value: FieldValue): string
}

export const FieldContext = createContext<FieldContextValue | null>(null)

/** 最寄りの Field の情報（Field の外なら null） */
export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext)
}

type Validatable = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export interface UseFieldControlOptions {
  /** 利用者が渡した id（無ければ自動） */
  id?: string
  /** 利用者が渡した required */
  required?: boolean
  /** 利用者が渡した aria-describedby（Field のヒント・エラーの id と結合する） */
  describedBy?: string
  /** 利用者が渡した aria-invalid / invalid */
  invalid?: boolean
  /** valueMissing の文言の種類（チェックボックスは check、ラジオ・セレクトは choice） */
  missing?: ValidationContext['missing']
}

/**
 * フォーム部品側のフック。最寄りの Field に登録し、ネイティブ要素に付ける属性と、
 * 「触れた後」の検証メッセージの報告を受け持つ（元の FieldControlController + JimbleFormElement の一部）。
 *
 * 使い方:
 * ```tsx
 * const field = useFieldControl({ id, required, describedBy: props['aria-describedby'] })
 * <input {...field.controlProps} onBlur={field.onBlur} onInvalid={field.onInvalid} onChange={(e) => { …; field.onValueChange(e.currentTarget, value) }} />
 * ```
 *
 * - 検証メッセージは、最初にフォーカスが外れたあと（または送信を試みて invalid が起きたあと）から表示する。
 * - Field の validate があれば、値が変わるたびに setCustomValidity で反映する（フォームの送信も止まる）。
 * - Field の外では、メッセージは表示しない（aria-invalid だけ付ける）。
 */
export function useFieldControl(options: UseFieldControlOptions = {}) {
  const field = useFieldContext()
  const t = useTranslate()
  const autoId = useId()
  const ownId = options.id ?? autoId
  const id = ownId
  const [touched, setTouched] = useState(false)
  const [message, setMessage] = useState('')
  const elRef = useRef<Validatable | null>(null)

  const register = field?.register
  useEffect(() => register?.(ownId), [register, ownId])

  const required = options.required ?? field?.required ?? false
  const invalid =
    options.invalid ?? (field?.explicitError || (touched && message !== '') || false)

  const describedBy =
    [options.describedBy, field?.hintId, field?.errorId].filter(Boolean).join(' ') || undefined

  const runValidator = field?.runValidator
  /** 要素の状態から検証メッセージを計算する（Field の validate も含む） */
  const evaluate = useCallback(
    (el: Validatable, value?: FieldValue) => {
      if (runValidator) {
        const custom = runValidator(value ?? el.value)
        el.setCustomValidity(custom)
      }
      return getValidationMessage(el, t, options.missing)
    },
    [runValidator, t, options.missing],
  )

  const report = field?.report
  useEffect(() => {
    report?.(ownId, touched ? message : '')
  }, [report, ownId, touched, message])
  useEffect(() => () => report?.(ownId, ''), [report, ownId])

  /** 値が変わったときに呼ぶ（checked などの値は第 2 引数で渡す） */
  const onValueChange = useCallback(
    (el: Validatable, value?: FieldValue) => {
      elRef.current = el
      setMessage(evaluate(el, value))
    },
    [evaluate],
  )
  /**
   * 要素を検証して「触れた」にする。フォーカスを受ける要素と検証する要素が違う部品
   * （ラジオのグループ、ボタンで開くセレクト）は、onBlur / onInvalid の代わりにこれを呼ぶ。
   */
  const touch = useCallback(
    (el: Validatable, value?: FieldValue) => {
      elRef.current = el
      setMessage(evaluate(el, value))
      setTouched(true)
    },
    [evaluate],
  )
  const onBlur = useCallback(
    (event: FocusEvent<Validatable>) => {
      elRef.current = event.currentTarget
      setMessage(evaluate(event.currentTarget))
      setTouched(true)
    },
    [evaluate],
  )
  const onInvalid = useCallback(
    (event: FormEvent<Validatable>) => {
      // ブラウザ標準の吹き出しの代わりに、Field のエラーとして表示する
      if (field) event.preventDefault()
      elRef.current = event.currentTarget
      setMessage(evaluate(event.currentTarget))
      setTouched(true)
    },
    [evaluate, field],
  )

  return {
    field,
    id,
    touched,
    message,
    /** ネイティブのフォーム要素にそのまま渡す属性 */
    controlProps: {
      id,
      required: required || undefined,
      'aria-invalid': invalid || undefined,
      'aria-describedby': describedBy,
    },
    invalid,
    onValueChange,
    touch,
    onBlur,
    onInvalid,
  }
}
