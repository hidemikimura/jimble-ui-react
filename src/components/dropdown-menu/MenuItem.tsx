import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { chevronRight } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useMergedRef } from '../../internal/form-helpers'
import { renderIcon } from '../../internal/render-icon'
import {
  ITEM,
  ITEM_CHEVRON,
  ITEM_DANGER,
  ITEM_DEFAULT,
  ITEM_DISABLED,
  ITEM_LABEL,
  ITEM_PREFIX,
  SEPARATOR,
  SUBMENU,
} from './menu-classes'
import { hideSubmenusIn } from './menu-dom'
import { useMenuContext, type MenuSelectHandler } from './menu-context'
import { toIdent } from './popup-trigger'

export type MenuItemVariant = 'default' | 'danger'
export type MenuItemPart = 'prefix' | 'label' | 'submenu'

export interface MenuItemProps
  extends Omit<ComponentPropsWithRef<'div'>, 'onSelect' | 'role' | 'prefix' | 'children' | 'tabIndex'> {
  /** 選ばれたときに onSelect へ渡す値。既定は空文字 */
  value?: string
  /** 選べない項目。キーボード移動・先頭文字検索でも飛ばす */
  disabled?: boolean
  /** 破壊的な操作（削除など）は danger */
  variant?: MenuItemVariant
  /** 指定すると、選んだときにそのアドレスへ遷移する（`<a role="menuitem">` で描画する） */
  href?: string
  /** リンクの target（`_blank` なら rel="noopener" を付ける） */
  target?: string
  /** リンクの rel */
  rel?: string
  /** 前のアイコンなど（元の prefix スロット） */
  prefix?: ReactNode
  /**
   * サブメニューの項目（MenuItem / MenuSeparator）。渡すと、この項目はサブメニューを開く項目になる
   * （右に矢印が付き、選んでも onSelect は呼ばれない。入れ子にできる）。元の slot="submenu"
   */
  submenu?: ReactNode
  /** この項目が選ばれたとき（メニューの onSelect より先に呼ばれる）。`event.preventDefault()` で閉じない */
  onSelect?: MenuSelectHandler
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<MenuItemPart, string>>
  /** 項目の内容 */
  children?: ReactNode
}

/**
 * メニューの項目（元の jimble-menu-item）。`DropdownMenu` の子（または `submenu` の中）で使う。
 * ロールは menuitem。フォーカスの移動・選択は親のメニューが管理する。
 *
 * 状態は data 属性で CSS から選べる: `data-disabled` / `data-variant` / `data-submenu-open`。
 */
export function MenuItem(props: MenuItemProps) {
  const {
    value = '',
    disabled = false,
    variant = 'default',
    href,
    target,
    rel,
    prefix,
    submenu,
    onSelect,
    classNames,
    className,
    style,
    children,
    ref,
    ...rest
  } = props
  const ctx = useMenuContext()
  const uid = toIdent(useId())
  const labelId = `jb-menuitem-${uid}-label`
  const anchorName = `--jb-menuitem-${uid}`
  const elRef = useRef<HTMLElement | null>(null)
  const subRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef<HTMLElement>(elRef, ref as never)
  const [subOpen, setSubOpen] = useState(false)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect
  const hasSub = submenu != null && submenu !== false

  // メニューが選択を知らせられるよう、要素ごとに onSelect を登録する
  const handlers = ctx?.handlers
  useLayoutEffect(() => {
    const el = elRef.current
    if (!el || !handlers) return
    handlers.set(el, (v, e) => onSelectRef.current?.(v, e))
    return () => {
      handlers.delete(el)
    }
  }, [handlers])

  // サブメニューの開閉（外側のクリックなどで閉じたときも）を aria-expanded に合わせる
  useEffect(() => {
    const sub = subRef.current
    if (!sub) return
    const onToggle = (event: Event) => {
      const open = (event as ToggleEvent).newState === 'open'
      if (!open) hideSubmenusIn(sub)
      setSubOpen(open)
    }
    sub.addEventListener('toggle', onToggle)
    return () => sub.removeEventListener('toggle', onToggle)
  }, [hasSub])

  if (!ctx) {
    warn('MenuItem', 'MenuItem は DropdownMenu の中で使ってください。')
    return null
  }

  const classes = cx(
    ITEM,
    variant === 'danger' ? ITEM_DANGER : ITEM_DEFAULT,
    disabled && ITEM_DISABLED,
    ctx.itemClassName,
    className,
  )
  const itemStyle = hasSub ? ({ ...style, anchorName } as CSSProperties) : style
  const content = (
    <>
      {prefix != null ? (
        <span data-part="prefix" className={cx(ITEM_PREFIX, classNames?.prefix)}>
          {prefix}
        </span>
      ) : null}
      <span id={labelId} data-part="label" className={cx(ITEM_LABEL, classNames?.label)}>
        {children}
      </span>
      {hasSub ? renderIcon(chevronRight, ITEM_CHEVRON) : null}
      {hasSub ? (
        // サブメニューの面には名前を付けない（付けると、親の項目の名前にその名前が加わる。元と同じ）
        <div
          ref={subRef}
          popover="auto"
          role="menu"
          data-part="submenu"
          className={cx(SUBMENU, classNames?.submenu)}
          style={{ positionAnchor: anchorName } as CSSProperties}
        >
          {submenu}
        </div>
      ) : null}
    </>
  )
  const common = {
    ...rest,
    ref: mergedRef,
    role: 'menuitem',
    tabIndex: -1,
    'data-part': 'item',
    'data-value': value,
    'data-variant': variant,
    'data-disabled': disabled || undefined,
    'data-submenu-open': (hasSub && subOpen) || undefined,
    'aria-disabled': disabled || undefined,
    'aria-haspopup': hasSub ? ('menu' as const) : undefined,
    'aria-expanded': hasSub ? subOpen : undefined,
    // 開いたサブメニューの文字が名前に混ざらないよう、ラベルだけを名前にする
    'aria-labelledby': hasSub ? labelId : rest['aria-labelledby'],
    className: classes,
    style: itemStyle,
  }

  if (href !== undefined && !disabled && !hasSub) {
    return (
      <a {...(common as ComponentPropsWithRef<'a'>)} href={href} target={target} rel={rel ?? (target === '_blank' ? 'noopener' : undefined)}>
        {content}
      </a>
    )
  }
  return <div {...(common as ComponentPropsWithRef<'div'>)}>{content}</div>
}

export interface MenuSeparatorProps extends Omit<ComponentPropsWithRef<'div'>, 'role' | 'children'> {}

/** メニューの区切り線（元の jimble-menu-separator） */
export function MenuSeparator({ className, ...rest }: MenuSeparatorProps) {
  return <div {...rest} role="separator" data-part="separator" className={cx(SEPARATOR, className)} />
}
