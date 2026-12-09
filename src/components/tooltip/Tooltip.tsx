import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useIme } from '../../internal/ime'
import { useControllableState } from '../../internal/use-controllable'

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'
export type TooltipPart = 'base' | 'trigger' | 'popup'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 位置（アンカー配置）・出入りのフェードは tooltip.css（Tailwind で書けないため）。
const POPUP =
  'jb:m-0 jb:border-0 jb:px-2.5 jb:py-1.5 jb:text-xs jb:font-medium jb:leading-5 jb:shadow-md ' +
  'jb:[background-color:var(--jimble-tooltip-bg,var(--_t-color-surface-inverse))] jb:[color:var(--jimble-tooltip-text,var(--_t-color-fg-on-primary))] ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:[border-radius:var(--jimble-tooltip-radius,var(--_t-radius-md))]'
const PLACEMENTS: readonly TooltipPlacement[] = ['top', 'bottom', 'left', 'right']

/** ポインターを重ねてから表示するまでの既定の待ち時間（ミリ秒） */
const DEFAULT_DELAY = 300
/** ポインターが離れてから隠すまでの猶予（ツールチップの上へ移る間は消さない） */
const HIDE_GRACE = 120

const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])'

export interface TooltipProps
  extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'onPointerEnter' | 'onPointerLeave'> {
  /** 表示する文字。改行は `multiline` のときだけ効く */
  text: string
  /** ツールチップを出す対象。キーボードでフォーカスできる要素（ボタン・リンクなど）を 1 つ */
  children: ReactElement<{ 'aria-describedby'?: string }>
  /** 出る位置: `top`（既定）・`bottom`・`left`・`right`。画面に収まらないときは反対側に出る */
  placement?: TooltipPlacement
  /** 折り返しと改行を許可する（最大の幅 20rem）。付けなければ 1 行 */
  multiline?: boolean
  /** ポインターを重ねてから表示するまでの待ち時間（ミリ秒）。フォーカスでは待たない。既定 300 */
  delay?: number
  /** ツールチップを出さない */
  disabled?: boolean
  /** 表示中か（制御） */
  open?: boolean
  /** 最初に表示するか（非制御）。既定は false */
  defaultOpen?: boolean
  /** 表示・非表示が変わった（元の jimble-open / jimble-close） */
  onOpenChange?: (open: boolean) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<TooltipPart, string>>
}

/** useId の値を CSS の識別子に使える形にする */
function toIdent(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '')
}

/** 既存の aria-describedby に id を足す（重複させない） */
function addToken(existing: string | undefined, id: string): string {
  const ids = new Set((existing ?? '').split(/\s+/).filter(Boolean))
  ids.add(id)
  return [...ids].join(' ')
}

/** 子要素に aria-describedby を足す。要素でなければそのまま返す */
function describeChild(children: ReactNode, id: string | undefined): ReactNode {
  const child = Children.only(children)
  if (!id || !isValidElement<{ 'aria-describedby'?: string }>(child)) return child
  return cloneElement(child, { 'aria-describedby': addToken(child.props['aria-describedby'], id) })
}

/**
 * 表示・非表示の予約。フォーカスとホバーのどちらかが残っている間は隠さない。
 * 表示の可否（disabled・text）は呼び出し側で判断する。
 */
function useTooltipTimers(setOpen: (next: boolean) => void) {
  const focused = useRef(false)
  const hovered = useRef(false)
  const showTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const clear = useCallback(() => {
    clearTimeout(showTimer.current)
    clearTimeout(hideTimer.current)
  }, [])

  const schedule = useCallback(
    (show: boolean, wait: number) => {
      clear()
      const run = () => {
        if (show) setOpen(true)
        else if (!focused.current && !hovered.current) setOpen(false)
      }
      if (wait === 0) run()
      else if (show) showTimer.current = setTimeout(run, wait)
      else hideTimer.current = setTimeout(run, wait)
    },
    [clear, setOpen],
  )

  useEffect(() => clear, [clear])

  return { focused, hovered, schedule, clear, hideTimer }
}

/**
 * 囲んだ要素にマウスを重ねる、またはフォーカスすると、短い補足説明を出すツールチップ。
 *
 * - **囲む要素は、キーボードでフォーカスできるもの（ボタン・リンクなど）にする。**
 * - 説明は支援技術に伝わる。囲んだ要素に、ツールチップの id を `aria-describedby` として足す。
 * - 出るのはマウスを重ねたとき・フォーカスしたとき。**Esc で消せ**、ツールチップの上にポインターを移しても消えない
 *   （WCAG 1.4.13）。タッチでは、タップしてフォーカスしたときに出る。
 * - 大事な情報や操作は入れない（ツールチップは補足）。
 * - アイコンだけのボタンの名前は、ツールチップではなく `aria-label` で付ける。
 *
 * @cssprop [--jimble-tooltip-radius=var(--jimble-radius-md)] - 角丸
 * @cssprop [--jimble-tooltip-bg=var(--jimble-color-surface-inverse)] - 背景色
 * @cssprop [--jimble-tooltip-text=var(--jimble-color-text-on-primary)] - 文字色
 * @cssprop [--jimble-tooltip-max-width=20rem] - `multiline` のときの最大の幅
 */
export function Tooltip({
  text,
  children,
  placement = 'top',
  multiline = false,
  delay = DEFAULT_DELAY,
  disabled = false,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  classNames,
  ...rest
}: TooltipProps) {
  const reactId = useId()
  const popupId = `jb-tooltip-${toIdent(reactId)}`
  const anchorName = `--${popupId}`
  const triggerRef = useRef<HTMLSpanElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const { isComposing, handlers: imeHandlers } = useIme()

  const [rawOpen, setRawOpen] = useControllableState(open, defaultOpen, onOpenChange)
  const canShow = !disabled && text !== ''
  const visible = rawOpen && canShow
  const visibleRef = useRef(visible)
  visibleRef.current = visible
  const canShowRef = useRef(canShow)
  canShowRef.current = canShow

  // 変化があるときだけ知らせる（同じ値で onOpenChange を呼ばない）
  const setOpen = useCallback(
    (next: boolean) => {
      const target = next && canShowRef.current
      if (target !== visibleRef.current) setRawOpen(target)
    },
    [setRawOpen],
  )
  const { focused, hovered, schedule, clear, hideTimer } = useTooltipTimers(setOpen)

  // Popover API で最上層に出す・隠す
  useLayoutEffect(() => {
    const popup = popupRef.current
    if (!popup || typeof popup.showPopover !== 'function') return
    try {
      const shown = popup.matches(':popover-open')
      if (visible && !shown) popup.showPopover()
      else if (!visible && shown) popup.hidePopover()
    } catch {
      // 切り離された要素など、表示できない状態では何もしない
    }
  }, [visible])

  // 開いている間だけ Esc を効かせる。ダイアログの Esc には渡さない
  useEffect(() => {
    if (!visible) return
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isComposing(event)) return
      event.preventDefault()
      event.stopPropagation()
      focused.current = false
      hovered.current = false
      clear()
      setOpen(false)
    }
    document.addEventListener('keydown', onKeydown, true)
    return () => document.removeEventListener('keydown', onKeydown, true)
  }, [visible, isComposing, clear, setOpen, focused, hovered])

  useEffect(() => {
    const target = triggerRef.current?.firstElementChild
    if (target && !target.matches(FOCUSABLE) && !target.localName.includes('-')) {
      warn(
        'Tooltip',
        '囲んだ要素がキーボードでフォーカスできません。ボタンやリンクなど、フォーカスできる要素を囲んでください。',
      )
    }
  }, [])

  const onPointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType === 'touch') return // タッチはフォーカスで出す
    hovered.current = true
    schedule(true, delay)
  }
  const onPointerLeave = () => {
    hovered.current = false
    schedule(false, HIDE_GRACE)
  }
  const onPopupEnter = () => {
    hovered.current = true
    clearTimeout(hideTimer.current)
  }

  const known = PLACEMENTS.includes(placement) ? placement : 'top'

  return (
    <span
      data-jimble="tooltip"
      data-part="base"
      data-placement={known}
      data-open={visible || undefined}
      {...rest}
      {...imeHandlers}
      className={cx('jimble jb:inline-block', classNames?.base, className)}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={(event) => {
        focused.current = true
        schedule(true, 0)
        rest.onFocus?.(event)
      }}
      onBlur={(event) => {
        focused.current = false
        schedule(false, 0)
        rest.onBlur?.(event)
      }}
    >
      <span
        ref={triggerRef}
        data-part="trigger"
        className={cx('jb:inline-flex', classNames?.trigger)}
        style={{ anchorName } as CSSProperties}
      >
        {describeChild(children, text ? popupId : undefined)}
      </span>
      <div
        ref={popupRef}
        id={popupId}
        role="tooltip"
        popover="manual"
        data-part="popup"
        className={cx(
          POPUP,
          multiline ? 'jb:whitespace-pre-line' : 'jb:whitespace-nowrap',
          classNames?.popup,
        )}
        style={{ positionAnchor: anchorName } as CSSProperties}
        onPointerEnter={onPopupEnter}
        onPointerLeave={onPointerLeave}
      >
        {text}
      </div>
    </span>
  )
}
