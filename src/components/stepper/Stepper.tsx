import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react'
import { useTranslate } from '../../i18n'
import { check, exclamationCircle } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useMergedRef } from '../../internal/form-helpers'
import { renderIcon } from '../../internal/render-icon'

export type StepperOrientation = 'horizontal' | 'vertical'
export type StepperSize = 'sm' | 'md'
export type StepStatus = 'complete' | 'current' | 'upcoming'
export type StepperPart = 'base' | 'list'
export type StepPart = 'base' | 'indicator' | 'label' | 'description' | 'connector'

/** 横に並べる最小の幅（px）。これより狭いと、縦に並べる */
const NARROW_WIDTH = 512

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const LIST_BASE = 'jb:m-0 jb:flex jb:list-none jb:p-0'
const LIST_H = 'jb:items-start jb:gap-x-2'
const LIST_V = 'jb:flex-col'
// 横に並べるときは、段階が幅を等分する（つなぎ線がその中の残りを埋める）。縦のときは、中身の高さ
const ITEM_H = 'jb:block jb:min-w-0 jb:flex-[1_1_0]'
const ITEM_V = 'jb:block jb:min-w-0 jb:flex-none'
const WRAP_SIZE: Record<StepperSize, string> = {
  sm: 'jb:[--_ind:1.5rem]',
  md: 'jb:[--_ind:2rem]',
}
const INDICATOR_SIZE: Record<StepperSize, string> = {
  sm: 'jb:size-6 jb:text-xs',
  md: 'jb:size-8 jb:text-sm',
}
const ICON_SIZE: Record<StepperSize, string> = {
  sm: 'jb:size-4',
  md: 'jb:size-5',
}
const INDICATOR =
  'jb:inline-flex jb:shrink-0 jb:items-center jb:justify-center jb:rounded-full jb:border-2 jb:border-solid jb:font-medium ' +
  'jb:outline jb:outline-1 jb:outline-transparent'
type Tone = StepStatus | 'error'
// 丸: 済は塗りつぶし、現在・未は枠、エラーは危険色の枠（色は公開変数。既定は意味トークン）
const INDICATOR_TONE: Record<Tone, string> = {
  error:
    'jb:text-fg-danger jb:[background-color:var(--_t-color-surface-danger)] jb:[border-color:currentColor]',
  complete:
    'jb:text-fg-on-primary jb:[background-color:var(--jimble-stepper-complete-color,var(--_t-color-primary-600))] ' +
    'jb:[border-color:var(--jimble-stepper-complete-color,var(--_t-color-primary-600))]',
  current:
    'jb:[color:var(--jimble-stepper-current-color,var(--_t-color-fg-accent))] ' +
    'jb:[border-color:var(--jimble-stepper-current-color,var(--_t-color-primary-600))] jb:[background-color:var(--_t-color-surface)]',
  upcoming:
    'jb:text-fg-muted jb:[border-color:var(--jimble-stepper-upcoming-color,var(--_t-color-line-control))] ' +
    'jb:[background-color:var(--_t-color-surface)]',
}
const LABEL_TONE: Record<Tone, string> = {
  error: 'jb:text-fg-danger',
  complete: 'jb:text-fg',
  current: 'jb:text-fg jb:font-semibold',
  upcoming: 'jb:text-fg-muted',
}
const CONNECTOR_COMPLETE =
  'jb:[background-color:var(--jimble-stepper-complete-color,var(--_t-color-primary-600))]'
const CONNECTOR_TODO =
  'jb:[background-color:var(--jimble-stepper-connector-color,var(--_t-color-line-divider))]'
const CONNECTOR_H = 'jb:mx-2 jb:mt-[calc(var(--_ind)_/_2)] jb:h-0.5 jb:min-w-4 jb:flex-1'
const CONNECTOR_V = 'jb:mt-1 jb:w-0.5 jb:flex-1 jb:min-h-6'
const LAYOUT_H = 'jb:flex jb:items-start jb:gap-3 jb:text-start'
const LAYOUT_V = 'jb:flex jb:w-full jb:gap-3 jb:text-start'
const FOCUS =
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'
const BUTTON = 'jb:rounded-md jb:cursor-pointer'

/** 親の Stepper が、各段階に伝える情報 */
interface StepState {
  index: number
  total: number
  status: StepStatus
  last: boolean
  vertical: boolean
  size: StepperSize
  /** 押して選べる（navigable かつ済かつ disabled でない） */
  navigable: boolean
  /** 選ばれたときに呼ぶ */
  select: () => void
}

const StepContext = createContext<StepState>({
  index: 1,
  total: 1,
  status: 'upcoming',
  last: true,
  vertical: false,
  size: 'md',
  navigable: false,
  select: () => {},
})

export interface StepperProps extends Omit<ComponentPropsWithRef<'nav'>, 'onChange'> {
  /** 今の段階の `Step` の `value`。空のときは先頭が現在。どれにも合わないと、すべて未 */
  value?: string
  /** 並べる向き。既定は horizontal（幅が約 32rem より狭いと縦になる） */
  orientation?: StepperOrientation
  /** 大きさ。既定は md */
  size?: StepperSize
  /** 済の段階を押して選べるようにする（`onStepChange`） */
  navigable?: boolean
  /** 済の段階が選ばれた（navigable のとき）。引数はその段階の value。`value` を変えるのはアプリ */
  onStepChange?: (value: string) => void
  /** nav の名前。省略すると「進行状況」（辞書） */
  label?: string
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<StepperPart, string>>
}

type StepElement = ReactElement<StepProps>

/** 子のうち、Step の要素だけを集める（直下の子だけ） */
function collectSteps(children: ReactNode): StepElement[] {
  return Children.toArray(children).filter(
    (child): child is StepElement => isValidElement(child) && child.type === Step,
  )
}

/** 段階の値（`value` が空なら、並び順の番号） */
function stepValue(step: StepElement, index: number): string {
  return step.props.value || String(index + 1)
}

/** 要素の幅が NARROW_WIDTH より狭いか（ResizeObserver） */
function useNarrow(ref: RefObject<HTMLElement | null>): boolean {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? NARROW_WIDTH
      setNarrow(width > 0 && width < NARROW_WIDTH)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return narrow
}

/**
 * 段階を踏む入力（予約の登録など）の、今の位置と進み具合を見せる。直下に `Step` を並べる。
 *
 * 状態は `value`（今の段階の `value`）から決まる: 前の段階は「済」、今は「現在」（`aria-current="step"`）、後は「未」。
 * 利用者が操作しても `value` は変わらない（アプリが決める）。`navigable` を付けると、済の段階を押して選べて、
 * `onStepChange` が呼ばれる（未の段階・現在の段階・`disabled` は選べない）。
 *
 * スクリーンリーダーには、`nav`（`label`）の中の順序付きリストとして、「3/8 プラン：済」のように、
 * 番号・総数・名前・状態が伝わる（文言は辞書）。色だけに頼らず、済はチェック、エラーは警告のアイコンで示す。
 * 横に並べるときも、幅が約 32rem より狭いと、縦に並ぶ。
 *
 * @cssprop [--jimble-stepper-complete-color=var(--jimble-color-primary-600)] - 済の段階の丸と、済のつなぎ線の色
 * @cssprop [--jimble-stepper-current-color=var(--jimble-color-primary-600)] - 現在の段階の枠と番号の色
 * @cssprop [--jimble-stepper-upcoming-color=var(--jimble-color-ring-control)] - 未の段階の枠の色
 * @cssprop [--jimble-stepper-connector-color=var(--jimble-color-ring-divider)] - 済でないつなぎ線の色
 */
export function Stepper({
  value = '',
  orientation = 'horizontal',
  size = 'md',
  navigable = false,
  onStepChange,
  label,
  className,
  classNames,
  children,
  ref,
  ...rest
}: StepperProps) {
  const t = useTranslate()
  const navRef = useRef<HTMLElement>(null)
  const mergedRef = useMergedRef(navRef, ref)
  const narrow = useNarrow(navRef)
  const vertical = orientation === 'vertical' || narrow
  const known: StepperSize = size === 'sm' ? 'sm' : 'md'

  const steps = collectSteps(children)
  const values = steps.map(stepValue)
  const found = value === '' ? 0 : values.indexOf(value)
  const unmatched = found < 0 && steps.length > 0

  useEffect(() => {
    if (unmatched) warn('Stepper', `value="${value}" に合う Step がありません。`)
  }, [unmatched, value])

  return (
    <nav
      data-jimble="stepper"
      data-part="base"
      data-vertical={vertical || undefined}
      aria-label={label ?? t('stepper.label')}
      {...rest}
      ref={mergedRef}
      className={cx('jimble jb:block', classNames?.base, className)}
    >
      <ol data-part="list" className={cx(LIST_BASE, vertical ? LIST_V : LIST_H, classNames?.list)}>
        {steps.map((step, i) => {
          const status: StepStatus =
            found < 0 || i > found ? 'upcoming' : i < found ? 'complete' : 'current'
          const state: StepState = {
            index: i + 1,
            total: steps.length,
            status,
            last: i === steps.length - 1,
            vertical,
            size: known,
            navigable: navigable && status === 'complete' && !step.props.disabled,
            select: () => onStepChange?.(values[i]!),
          }
          return (
            <StepContext.Provider key={step.key ?? i} value={state}>
              {step}
            </StepContext.Provider>
          )
        })}
      </ol>
    </nav>
  )
}

export interface StepProps extends ComponentPropsWithRef<'li'> {
  /** この段階の値（親の `value` と照らす）。省略すると、並び順の番号（"1"、"2"…） */
  value?: string
  /** この段階に誤りがある（警告のアイコンと色で示す） */
  error?: boolean
  /** 選べない（`navigable` のとき）。表示は変わらない */
  disabled?: boolean
  /** 補足（選んだ値の要約など）。元の description スロット */
  description?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<StepPart, string>>
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== ''
}

/**
 * ステッパーの 1 段階。`children` が段階の名前、`description` が補足。
 * 状態（済・現在・未）と番号は、親の `Stepper` が決める。`Stepper` の直下に置くこと。
 */
export function Step({
  value: _value,
  error = false,
  disabled: _disabled,
  description,
  className,
  classNames,
  children,
  ...rest
}: StepProps) {
  const t = useTranslate()
  const { index, total, status, last, vertical, size, navigable, select } = useContext(StepContext)
  const tone: Tone = error ? 'error' : status

  const indicator = (
    <span
      data-part="indicator"
      aria-hidden="true"
      className={cx(INDICATOR, INDICATOR_SIZE[size], INDICATOR_TONE[tone], classNames?.indicator)}
    >
      {error
        ? renderIcon(exclamationCircle, ICON_SIZE[size])
        : status === 'complete'
          ? renderIcon(check, ICON_SIZE[size])
          : index}
    </span>
  )
  const statusText = error ? t('stepper.error') : t(`stepper.${status}`)
  const text = (
    <span className="jb:flex jb:min-w-0 jb:flex-col jb:text-start">
      <span data-part="label" className={cx('jb:text-sm jb:break-words', LABEL_TONE[tone], classNames?.label)}>
        <span className="jb:sr-only">{t('stepper.position', { index, total })}</span>
        {children}
        <span className="jb:sr-only">{statusText}</span>
      </span>
      {hasContent(description) ? (
        <span
          data-part="description"
          className={cx('jb:text-xs jb:break-words jb:text-fg-muted', classNames?.description)}
        >
          {description}
        </span>
      ) : null}
    </span>
  )
  const connector = last ? null : (
    <span
      data-part="connector"
      aria-hidden="true"
      className={cx(
        vertical ? CONNECTOR_V : CONNECTOR_H,
        status === 'complete' ? CONNECTOR_COMPLETE : CONNECTOR_TODO,
        classNames?.connector,
      )}
    />
  )
  // 縦: 左に丸とつなぎ線、右に名前と補足。横: 丸と名前の右に、つなぎ線
  const inner = vertical ? (
    <>
      <span className="jb:flex jb:flex-col jb:items-center">
        {indicator}
        {connector}
      </span>
      <span className={cx('jb:min-w-0 jb:pt-1', !last && 'jb:pb-6')}>{text}</span>
    </>
  ) : (
    <>
      {indicator}
      {text}
    </>
  )
  const layout = vertical ? LAYOUT_V : LAYOUT_H
  const body = navigable ? (
    <button
      data-part="base"
      type="button"
      className={cx(layout, BUTTON, FOCUS, classNames?.base)}
      onClick={select}
    >
      {inner}
    </button>
  ) : (
    <span data-part="base" className={cx(layout, classNames?.base)}>
      {inner}
    </span>
  )

  return (
    <li
      data-jimble="step"
      data-status={status}
      data-error={error || undefined}
      data-vertical={vertical || undefined}
      aria-current={status === 'current' ? 'step' : undefined}
      {...rest}
      className={cx(vertical ? ITEM_V : ITEM_H, className)}
    >
      {vertical ? (
        <span className={cx('jb:flex', WRAP_SIZE[size])}>{body}</span>
      ) : (
        <span className={cx('jb:flex jb:items-start', WRAP_SIZE[size])}>
          {body}
          {connector}
        </span>
      )}
    </li>
  )
}
