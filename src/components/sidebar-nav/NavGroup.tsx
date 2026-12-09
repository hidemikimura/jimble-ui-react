import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'
import { chevronDown } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { CHEVRON, ICON, ICON_STYLE, IDLE, INITIAL, LABEL, LABEL_HIDDEN, LINK, LIST } from './classes'
import { initialOf, useSidebarCompact } from './sidebar-context'

export type NavGroupPart = 'item' | 'button' | 'icon' | 'initial' | 'label' | 'chevron' | 'panel'

interface NavGroupOwnProps {
  /** 見出しの文字（必須） */
  label: string
  /** 見出しの前のアイコン。細い表示では、アイコンの有無で見せ方が変わる */
  icon?: ReactNode
  /** 開いているか（制御）。onOpenChange と組で使う */
  open?: boolean
  /** 最初に開いているか（非制御）。未指定なら、中に現在のページ（current の項目）があるときだけ開く */
  defaultOpen?: boolean
  /** 見出しのボタンで開閉したとき（元の jimble-open / jimble-close） */
  onOpenChange?: (open: boolean) => void
  /** NavItem */
  children?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり）。`className` は一覧の項目（li）に付く */
  classNames?: Partial<Record<NavGroupPart, string>>
}

export type NavGroupProps = NavGroupOwnProps &
  Omit<ComponentPropsWithRef<'li'>, keyof NavGroupOwnProps>

// 細い表示で、アイコンのないグループは、見出しを出さず、前のグループとの間に区切り線を引く
const FLAT =
  'jb:mt-2 jb:pt-2 jb:border-t jb:border-line-divider jb:first:mt-0 jb:first:pt-0 jb:first:border-t-0'

/**
 * 折りたためる項目のまとまり（disclosure パターン）。見出しのボタンで開閉する（aria-expanded / aria-controls）。
 * 中に現在のページ（`current` の NavItem）があると、最初から開く（非制御で defaultOpen が無いとき）。
 *
 * 細い表示（compact）では:
 * - アイコンのあるグループは、子項目と開閉の矢印を隠し、開閉の状態は「閉じている」と伝える（open は覚えている）。
 * - アイコンのないグループは、見出しを出さず、子項目をそのまま並べる（名前は一覧の aria-label に残る）。
 */
export function NavGroup({
  label,
  icon,
  open: openProp,
  defaultOpen,
  onOpenChange,
  children,
  className,
  classNames,
  ...rest
}: NavGroupProps) {
  const compact = useSidebarCompact()
  const panelId = useId()
  const panelRef = useRef<HTMLUListElement>(null)
  const [inner, setInner] = useState(defaultOpen ?? false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : inner

  // 中に現在のページがあれば、最初から開く（描画前に。イベントは出さない）
  useLayoutEffect(() => {
    if (controlled || defaultOpen !== undefined) return
    if (panelRef.current?.querySelector('[aria-current="page"]')) setInner(true)
    // 初回だけ（元も最初の描画の前に 1 回だけ調べる）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = () => {
    const next = !open
    if (!controlled) setInner(next)
    onOpenChange?.(next)
  }

  const hasIcon = icon != null && icon !== false
  const flat = compact && !hasIcon
  const expanded = open && !compact

  return (
    <li
      data-jimble="nav-group"
      data-part="item"
      data-open={open || undefined}
      data-flat={flat || undefined}
      {...rest}
      className={cx('jb:block', flat && FLAT, classNames?.item, className)}
    >
      <button
        type="button"
        data-part="button"
        className={cx(LINK, IDLE, 'jb:cursor-pointer', flat && 'jb:hidden', classNames?.button)}
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={toggle}
      >
        {hasIcon ? (
          <span data-part="icon" style={ICON_STYLE} className={cx(ICON, classNames?.icon)}>
            {icon}
          </span>
        ) : null}
        {compact && !hasIcon ? (
          <span data-part="initial" aria-hidden="true" className={cx(INITIAL, classNames?.initial)}>
            {initialOf(label)}
          </span>
        ) : null}
        <span
          data-part="label"
          className={cx(compact ? LABEL_HIDDEN : `${LABEL} jb:text-start`, classNames?.label)}
        >
          {label}
        </span>
        <span
          data-part="chevron"
          aria-hidden="true"
          className={cx(compact ? 'jb:hidden' : CHEVRON, !compact && open && 'jb:rotate-180', classNames?.chevron)}
        >
          {renderIcon(chevronDown, 'jb:size-4')}
        </span>
      </button>
      <ul
        ref={panelRef}
        id={panelId}
        role="list"
        data-part="panel"
        aria-label={flat ? label : undefined}
        className={cx(
          flat ? LIST : expanded ? `jb:mt-0.5 jb:ps-3 ${LIST}` : 'jb:hidden',
          classNames?.panel,
        )}
      >
        {children}
      </ul>
    </li>
  )
}
