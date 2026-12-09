import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cx } from '../../internal/cx'
import { useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import { Typeahead } from '../../internal/typeahead'
import { ANCHOR, MENU, MENU_PLACEMENT, ROOT } from './menu-classes'
import { MenuContext, type MenuContextValue, type MenuSelectEvent } from './menu-context'
import {
  hasSubmenu,
  hideSubmenu,
  hideSubmenusIn,
  isItemEnabled,
  isSubmenuOpen,
  itemFromTarget,
  itemsOf,
  itemText,
  ownerOf,
  showSubmenu,
  siblingsOf,
  submenuOf,
} from './menu-dom'
import { knownPlacement, toIdent, triggerIdOf, withPopupAria, type PopupPlacement } from './popup-trigger'
import { usePopup, type CommonCloseReason } from './use-popup'

export type MenuPlacement = PopupPlacement
/** 閉じた理由。trigger はトリガーの押し直し、api は親が open を false にした */
export type MenuCloseReason = 'escape' | 'action' | 'tab' | CommonCloseReason
export type DropdownMenuPart = 'base' | 'anchor' | 'menu' | 'item'

/** マウスを重ねてから、サブメニューを開く（ほかのサブメニューを閉じる）までの時間。斜めに横切った項目では開かない */
const HOVER_DELAY = 150

export interface DropdownMenuProps
  extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'onSelect'> {
  /** メニューを開くボタン（Button など）。aria-haspopup="menu" / aria-expanded / aria-controls が足される */
  trigger: ReactElement
  /** 項目（MenuItem / MenuSeparator） */
  children?: ReactNode
  /** メニューを開く位置。画面に収まらないときは反転する。既定は bottom-start */
  placement?: MenuPlacement
  /** メニューの名前。省略するとトリガー（aria-labelledby）が名前になる */
  label?: string
  /** 開いているか（制御） */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** 開閉が変わったとき */
  onOpenChange?: (open: boolean) => void
  /** 閉じたとき（理由つき。元の jimble-close） */
  onClose?: (reason: MenuCloseReason) => void
  /** 項目が選ばれたとき（サブメニューの項目も含む。元の jimble-select）。`event.preventDefault()` で閉じない */
  onSelect?: (value: string, event: MenuSelectEvent) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<DropdownMenuPart, string>>
}

type FocusTarget = 'first' | 'last'

/** 選択の通知に渡すもの（preventDefault で閉じない） */
function createSelectEvent(value: string, item: HTMLElement): MenuSelectEvent {
  let prevented = false
  return {
    value,
    item,
    get defaultPrevented() {
      return prevented
    },
    preventDefault() {
      prevented = true
    },
  }
}

/**
 * ドロップダウンメニュー（WAI-ARIA の menu button パターン）。トリガーは `trigger` に、項目は `MenuItem` で書く。
 * メニューは Popover API のトップレイヤーに表示され、位置は CSS Anchor Positioning で決まる（画面の端では反転する）。
 *
 * - キーボード: ↑↓（端は循環・無効は飛ばす）・Home / End・先頭文字検索（IME の変換中は除く）・Enter / Space で実行・
 *   Esc で閉じてトリガーへ戻る・Tab は同期的に閉じてトリガーの次へ進む。
 * - `MenuItem` の `submenu` でサブメニューになる（→ / Enter / Space・クリック・マウスを重ねると開き、← / Esc で閉じて親に戻る）。
 * - チェック付き項目・グループは未対応（元と同じ）。
 *
 * 状態は data 属性で CSS から選べる: root の `data-open` / `data-placement`。
 *
 * @cssprop [--jimble-color-item-hover=var(--jimble-color-surface-sunken)] - 項目にマウスを重ねた・選んでいる背景
 * @cssprop [--jimble-menu-radius=var(--jimble-radius-overlay)] - 角丸
 */
export function DropdownMenu(props: DropdownMenuProps) {
  const {
    trigger,
    children,
    placement = 'bottom-start',
    label,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onClose,
    onSelect,
    classNames,
    className,
    style,
    ref,
    ...rest
  } = props
  const uid = toIdent(useId())
  const menuId = `jb-menu-${uid}`
  const triggerId = triggerIdOf(trigger) ?? `jb-menu-${uid}-trigger`
  const anchorName = `--jb-menu-${uid}`
  const rootRef = useRef<HTMLSpanElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef<HTMLSpanElement>(rootRef, ref)
  const ime = useIme()
  const typeahead = useMemo(() => new Typeahead(), [])
  const focusOnOpen = useRef<FocusTarget>('first')
  const hoverItem = useRef<HTMLElement | null>(null)
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const suppressClick = useRef(false)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect
  const handlers = useMemo<MenuContextValue['handlers']>(() => new Map(), [])

  /** 項目にフォーカスする（同じ階層でロービング tabindex） */
  const focusItem = useCallback((item: HTMLElement | undefined) => {
    if (!item) return
    for (const el of siblingsOf(item)) el.tabIndex = el === item ? 0 : -1
    item.focus()
  }, [])

  const hideAllSubmenus = useCallback(() => {
    clearTimeout(hoverTimer.current)
    hoverItem.current = null
    hideSubmenusIn(menuRef.current)
  }, [])

  const popup = usePopup<MenuCloseReason>({
    open: openProp,
    defaultOpen,
    onOpenChange,
    onClose: onClose as ((reason: MenuCloseReason) => void) | undefined,
    rootRef,
    popupRef: menuRef,
    onShown: () => {
      const enabled = itemsOf(menuRef.current).filter(isItemEnabled)
      focusItem(focusOnOpen.current === 'last' ? enabled[enabled.length - 1] : enabled[0])
      focusOnOpen.current = 'first'
    },
    onBeforeHide: hideAllSubmenus,
  })
  const { open, close, changeOpen } = popup

  useEffect(() => () => clearTimeout(hoverTimer.current), [])

  const show = (focus: FocusTarget) => {
    focusOnOpen.current = focus
    changeOpen(true)
  }

  // ---- サブメニュー ---------------------------------------------------------------------------
  /** サブメニューを開いて、最初の有効な項目にフォーカスする */
  const openSubmenu = (item: HTMLElement) => {
    if (!isItemEnabled(item) || !hasSubmenu(item)) return
    showSubmenu(item)
    focusItem(itemsOf(submenuOf(item)).find(isItemEnabled))
  }
  /** サブメニューを閉じて、親の項目にフォーカスを戻す */
  const closeSubmenu = (owner: HTMLElement) => {
    hideSubmenu(owner)
    focusItem(owner)
  }

  // ---- 項目の実行 -----------------------------------------------------------------------------
  const activate = (item: HTMLElement, fromClick: boolean) => {
    if (!isItemEnabled(item)) return
    if (hasSubmenu(item)) {
      openSubmenu(item)
      return
    }
    const value = item.dataset.value ?? ''
    const event = createSelectEvent(value, item)
    handlers.get(item)?.(value, event)
    onSelectRef.current?.(value, event)
    const isLink = item instanceof HTMLAnchorElement
    // キーボードで選んだリンクは、ネイティブの click で遷移させる（マウスのときは既定動作に任せる）
    if (isLink && !fromClick) {
      suppressClick.current = true
      try {
        item.click()
      } finally {
        suppressClick.current = false
      }
    }
    if (!event.defaultPrevented) close('action', !isLink)
  }

  // ---- トリガー -------------------------------------------------------------------------------
  const handleTriggerClick = () => {
    if (popup.onTriggerClick()) show('first')
  }
  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      show(event.key === 'ArrowDown' ? 'first' : 'last')
    }
  }

  // ---- メニュー -------------------------------------------------------------------------------
  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const current = itemFromTarget(event.target)
    const enabled = (current ? siblingsOf(current) : itemsOf(menuRef.current)).filter(isItemEnabled)
    const owner = current ? ownerOf(current, menuRef.current) : null
    const at = current ? enabled.indexOf(current) : -1
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusItem(enabled[(at + 1) % enabled.length])
        return
      case 'ArrowUp':
        event.preventDefault()
        focusItem(enabled[(at - 1 + enabled.length) % enabled.length])
        return
      case 'Home':
        event.preventDefault()
        focusItem(enabled[0])
        return
      case 'End':
        event.preventDefault()
        focusItem(enabled[enabled.length - 1])
        return
      case 'ArrowRight':
        if (!current || !hasSubmenu(current)) return
        event.preventDefault()
        openSubmenu(current)
        return
      case 'ArrowLeft':
        if (!owner) return
        event.preventDefault()
        closeSubmenu(owner)
        return
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (current) activate(current, false)
        return
      case 'Escape':
        // サブメニューの中では、そのサブメニューだけを閉じる（APG）
        event.preventDefault()
        if (owner) closeSubmenu(owner)
        else close('escape', true)
        return
      case 'Tab':
        // トリガーの次へ進む（APG）。フォーカスをトリガーに戻してから、既定の Tab に任せる
        close('tab', true)
        return
    }
    if (Typeahead.isChar(event) && !ime.isComposing(event)) {
      const hit = typeahead.match(event.key, enabled, current ?? undefined, itemText)
      if (hit) focusItem(hit)
    }
  }

  const handleMenuClick = (event: MouseEvent<HTMLDivElement>) => {
    if (suppressClick.current) return
    const item = itemFromTarget(event.target)
    if (!item) return
    if (!isItemEnabled(item)) {
      event.preventDefault()
      return
    }
    // サブメニューを開いている項目を、もう一度押すと閉じる
    if (hasSubmenu(item) && isSubmenuOpen(item)) closeSubmenu(item)
    else activate(item, true)
  }

  // マウスで指した項目にフォーカスを移す（ネイティブのメニューと同じ）。少し止まったら、
  // その項目のサブメニューを開き、同じ階層のほかのサブメニューを閉じる
  const handleMenuPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const item = itemFromTarget(event.target)
    if (!item || !isItemEnabled(item)) return
    if (document.activeElement !== item) focusItem(item)
    if (item === hoverItem.current) return
    hoverItem.current = item
    clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => showSubmenu(item), HOVER_DELAY)
  }

  // ---- 描画 -----------------------------------------------------------------------------------
  const known = knownPlacement(placement)
  const ctx = useMemo<MenuContextValue>(
    () => ({ handlers, itemClassName: classNames?.item }),
    [handlers, classNames?.item],
  )

  return (
    <span
      {...rest}
      ref={mergedRef}
      data-jimble="dropdown-menu"
      data-part="base"
      data-open={open || undefined}
      data-placement={known}
      className={cx(ROOT, classNames?.base, className)}
      style={style}
      {...ime.handlers}
    >
      <span
        data-part="anchor"
        className={cx(ANCHOR, classNames?.anchor)}
        style={{ anchorName } as CSSProperties}
        onPointerDown={popup.onTriggerPointerDown}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
      >
        {withPopupAria('DropdownMenu', trigger, {
          haspopup: 'menu',
          expanded: open,
          controls: menuId,
          id: triggerId,
        })}
      </span>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        role="menu"
        data-part="menu"
        aria-label={label || undefined}
        aria-labelledby={label ? undefined : triggerId}
        className={cx(MENU, MENU_PLACEMENT[known], classNames?.menu)}
        style={{ positionAnchor: anchorName } as CSSProperties}
        onKeyDown={handleMenuKeyDown}
        onClick={handleMenuClick}
        onPointerMove={handleMenuPointerMove}
      >
        <MenuContext.Provider value={ctx}>{children}</MenuContext.Provider>
      </div>
    </span>
  )
}
