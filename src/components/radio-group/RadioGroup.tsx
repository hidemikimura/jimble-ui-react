import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
} from 'react'
import { cx } from '../../internal/cx'
import { useFieldControl } from '../../internal/field-context'
import { useFormReset, useMergedRef } from '../../internal/form-helpers'
import { RadioGroupContext, type RadioGroupContextValue, type RadioSize } from './radio-context'

export type RadioGroupOrientation = 'vertical' | 'horizontal'
export type RadioGroupAppearance = 'default' | 'segmented'
export type RadioGroupPart = 'base'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const LAYOUT_VERTICAL = 'jb:flex jb:flex-col jb:gap-2'
const LAYOUT_HORIZONTAL = 'jb:flex jb:flex-row jb:flex-wrap jb:gap-x-6 jb:gap-y-2'
const LAYOUT_SEGMENTED =
  'jb:inline-flex jb:align-middle jb:flex-row jb:gap-1 jb:rounded-control jb:bg-surface-sunken jb:p-1 ' +
  'jb:outline jb:outline-1 jb:outline-transparent'

type NativeDivProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'role' | 'children'>

export interface RadioGroupProps extends NativeDivProps {
  /** 選ばれているラジオの value（制御）。未選択は空文字。onValueChange と一緒に使う */
  value?: string
  /** 初期値（非制御）。フォームの reset でここに戻る */
  defaultValue?: string
  /** 選択が変わった */
  onValueChange?: (value: string) => void
  /** 送信名。省略すると自動で付ける（ネイティブのラジオのグループ分けに必要） */
  name?: string
  /** 並べる向き。既定は vertical（segmented では効かず、常に横） */
  orientation?: RadioGroupOrientation
  /** 見た目。`segmented` は、ボタンを横につなげた見た目 */
  appearance?: RadioGroupAppearance
  /** 大きさ。既定は md */
  size?: RadioSize
  /** グループ全体を操作不可にする */
  disabled?: boolean
  /** 必須。未選択だと「いずれかを選択してください」 */
  required?: boolean
  /** エラー表示にする（Field の外で使うとき） */
  invalid?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<RadioGroupPart, string>>
  /** Radio を並べる */
  children?: ReactNode
}

/**
 * ラジオのグループ。子の `Radio` はネイティブの `<input type="radio">` で、選ばれたものの `value` が `name` で送信される。
 * キーボード操作はネイティブのまま（Tab でグループに入り、矢印キーで移動と同時に選択、Space で選択）。
 *
 * グループの名前は `aria-label` / `aria-labelledby` で付ける。Field の中では Field のラベルが名前になる。
 * `ref` と、残りの props は role="radiogroup" の要素に渡す。
 */
export function RadioGroup({
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  orientation = 'vertical',
  appearance = 'default',
  size = 'md',
  disabled = false,
  required: requiredProp,
  invalid: invalidProp,
  id,
  ref,
  className,
  classNames,
  children,
  ...rest
}: RadioGroupProps) {
  const autoName = useId()
  const groupName = name || `jb-radio-${autoName}`
  const controlled = valueProp !== undefined
  const [inner, setInner] = useState(defaultValue ?? '')
  const current = controlled ? (valueProp ?? '') : inner
  const rootRef = useRef<HTMLDivElement | null>(null)
  const mergedRef = useMergedRef(rootRef, ref)
  const field = useFieldControl({
    id,
    required: requiredProp,
    describedBy: rest['aria-describedby'],
    invalid: invalidProp,
    missing: 'choice',
  })
  const required = field.controlProps.required ?? false

  // 検証は常に同じ 1 つのラジオ（最初の有効なもの）で行う。他のラジオに独自の検証メッセージを残さない
  const anchor = (): HTMLInputElement | undefined => {
    const radios = [...(rootRef.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? [])].filter(
      (r) => r.name === groupName,
    )
    const target = radios.find((r) => !r.disabled) ?? radios[0]
    for (const r of radios) if (r !== target) r.setCustomValidity('')
    return target
  }
  const evaluate = (value: string) => {
    const el = anchor()
    if (el) field.onValueChange(el, value)
  }

  // 最初・値の変化・Field の validate の差し替えのたびに検証し直す（表示は触れた後だけ）
  const { onValueChange: validateNow } = field
  useEffect(() => {
    evaluate(current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validateNow, current])

  useFormReset(
    rootRef,
    (el) => el.closest('form'),
    controlled
      ? undefined
      : (el) => {
          const checked = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
            (r) => r.name === groupName && r.checked,
          )
          setInner(checked?.value ?? '')
        },
  )

  const context: RadioGroupContextValue = {
    name: groupName,
    value: current,
    controlled,
    defaultValue: defaultValue ?? '',
    disabled,
    required,
    size,
    segmented: appearance === 'segmented',
    select(next) {
      if (next === current) return
      if (!controlled) setInner(next)
      evaluate(next)
      onValueChange?.(next)
    },
    onRadioBlur(event: FocusEvent<HTMLInputElement>) {
      // グループの中でのフォーカス移動（矢印キー）は「離れた」に数えない
      if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
      const el = anchor()
      if (!el) return
      field.touch(el, current)
    },
    onRadioInvalid(event: FormEvent<HTMLInputElement>) {
      // ブラウザ標準の吹き出しの代わりに、Field のエラーとして表示する
      if (field.field) event.preventDefault()
      const el = anchor()
      if (!el) return
      field.touch(el, current)
    },
  }

  const layout =
    appearance === 'segmented' ? LAYOUT_SEGMENTED : orientation === 'horizontal' ? LAYOUT_HORIZONTAL : LAYOUT_VERTICAL
  const labelledBy = rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : field.field?.labelId)

  return (
    <div
      {...rest}
      ref={mergedRef}
      id={field.controlProps.id}
      role="radiogroup"
      data-jimble="radio-group"
      data-part="base"
      data-orientation={appearance === 'segmented' ? 'horizontal' : orientation}
      data-appearance={appearance}
      data-disabled={disabled || undefined}
      data-invalid={field.invalid || undefined}
      aria-labelledby={labelledBy}
      aria-required={required || undefined}
      aria-invalid={field.controlProps['aria-invalid']}
      aria-disabled={disabled || undefined}
      aria-describedby={field.controlProps['aria-describedby']}
      className={cx('jimble', layout, classNames?.base, className)}
    >
      <RadioGroupContext.Provider value={context}>{children}</RadioGroupContext.Provider>
    </div>
  )
}
