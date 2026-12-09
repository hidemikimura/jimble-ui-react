import { useCallback, useId, useMemo, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import { useTranslate } from '../../i18n'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import {
  FieldContext,
  type FieldContextValue,
  type FieldValidator,
  type FieldValue,
} from '../../internal/field-context'

export type FieldPart = 'base' | 'label' | 'required' | 'hint' | 'error'

export interface FieldProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** ラベル。最初のフォーム部品に `<label htmlFor>` で結び付く */
  label?: ReactNode
  /** 補足説明。部品の aria-describedby に入る */
  hint?: ReactNode
  /** 明示するエラー（サーバー側の検証結果など）。空なら、部品の検証メッセージ（触れた後）を表示する */
  error?: ReactNode
  /** 必須の表示を出し、中の部品を必須にする */
  required?: boolean
  /** 独自の検証（同期）。値を受け取り、エラーメッセージ（または null など）を返す */
  validate?: FieldValidator
  /** フォーム部品（Input など） */
  children?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<FieldPart, string>>
}

/** ReactNode が「中身がある」か（null・undefined・false・空文字は無し） */
function hasContent(node: ReactNode): boolean {
  return node !== null && node !== undefined && node !== false && node !== ''
}

/**
 * ラベル・ヒント・エラーを付けるための入れ物。中に置いた Input などのフォーム部品と連携する。
 *
 * light DOM なので、元の Web Components 版と違い、見えている文言をそのまま IDREF で結ぶ
 * （ラベルは `<label htmlFor>`、ヒント・エラーは部品の `aria-describedby`）。
 *
 * **独自の検証（`validate`）**: 値を受け取り、エラーメッセージを返す関数。
 * - 最初・値が変わったとき・フォーカスが外れたとき・`validate` を差し替えたときに呼ばれる（空の値でも呼ばれる）。
 * - 空でない文字列を返すとエラー。表示は、部品から一度フォーカスが外れたあと（または送信を試みたあと）。
 * - エラーの間は、フォームの検証が通らず、送信されない。
 * - 例外を投げたら「検証できませんでした」になる。
 */
export function Field(props: FieldProps) {
  const { label, hint, error, required = false, validate, children, classNames, className, ...rest } = props
  const t = useTranslate()
  const baseId = useId()

  // 登録された部品の id（登録順）と、部品ごとの検証メッセージ（触れた後だけ）
  const [controls, setControls] = useState<readonly string[]>([])
  const [reports, setReports] = useState<Readonly<Record<string, string>>>({})

  const register = useCallback((id: string) => {
    setControls((prev) => (prev.includes(id) ? prev : [...prev, id]))
    return () => {
      setControls((prev) => prev.filter((c) => c !== id))
      setReports((prev) => {
        if (!(id in prev)) return prev
        const { [id]: _removed, ...next } = prev
        return next
      })
    }
  }, [])

  const report = useCallback((id: string, message: string) => {
    setReports((prev) => ((prev[id] ?? '') === message ? prev : { ...prev, [id]: message }))
  }, [])

  // validate が無いときも関数を渡す（空文字を返し、前に付けた setCustomValidity を消すため）
  const runValidator = useCallback(
    (value: FieldValue): string => {
      if (!validate) return ''
      try {
        const result = validate(value)
        return typeof result === 'string' ? result : ''
      } catch (err) {
        warn('Field', `validate が例外を投げました: ${String(err)}`)
        return t('field.validateFailed')
      }
    },
    [validate, t],
  )

  const explicitError = hasContent(error)
  const reported = controls.map((id) => reports[id] ?? '').find((m) => m !== '') ?? ''
  const shownError: ReactNode = explicitError ? error : reported
  const showError = hasContent(shownError)
  const showLabel = hasContent(label)
  const showHint = hasContent(hint)

  const labelId = showLabel ? `${baseId}-label` : undefined
  const hintId = showHint ? `${baseId}-hint` : undefined
  const errorId = showError ? `${baseId}-error` : undefined
  const controlId = controls[0] ?? ''

  const value = useMemo<FieldContextValue>(
    () => ({
      controlId,
      labelId,
      hintId,
      errorId,
      label: typeof label === 'string' ? label : '',
      required,
      explicitError,
      invalid: showError,
      register,
      report,
      runValidator,
    }),
    [controlId, labelId, hintId, errorId, label, required, explicitError, showError, register, report, runValidator],
  )

  return (
    <div
      {...rest}
      data-jimble="field"
      data-part="base"
      data-invalid={showError || undefined}
      data-required={required || undefined}
      className={cx('jimble jb:flex jb:flex-col jb:gap-1.5', classNames?.base, className)}
    >
      {showLabel ? (
        <div className="jb:flex jb:items-baseline jb:gap-2">
          <label
            id={labelId}
            htmlFor={controlId || undefined}
            data-part="label"
            className={cx('jb:text-sm jb:font-medium jb:text-fg', classNames?.label)}
          >
            {label}
          </label>
          {required ? (
            // 必須はネイティブの required で読み上げられるので、表示だけ
            <span
              data-part="required"
              aria-hidden="true"
              className={cx('jb:text-xs jb:text-fg-danger', classNames?.required)}
            >
              {t('field.required')}
            </span>
          ) : null}
        </div>
      ) : null}
      <FieldContext.Provider value={value}>{children}</FieldContext.Provider>
      {showHint ? (
        <p id={hintId} data-part="hint" className={cx('jb:text-sm jb:text-fg-muted', classNames?.hint)}>
          {hint}
        </p>
      ) : null}
      {showError ? (
        <p id={errorId} data-part="error" className={cx('jb:text-sm jb:text-fg-danger', classNames?.error)}>
          {shownError}
        </p>
      ) : null}
    </div>
  )
}
