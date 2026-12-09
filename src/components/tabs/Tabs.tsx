import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { cx } from '../../internal/cx'
import { useControllableState } from '../../internal/use-controllable'

export type TabsActivation = 'auto' | 'manual'
export type TabsOrientation = 'horizontal' | 'vertical'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const ROOT_H = 'jimble jb:flex jb:flex-col'
const ROOT_V = 'jimble jb:flex jb:gap-4'
const LIST_H = 'jb:flex jb:overflow-x-auto jb:shadow-[inset_0_-1px_0_0_var(--_t-color-line-divider)]'
const LIST_V = 'jb:flex jb:shrink-0 jb:flex-col jb:shadow-[inset_-1px_0_0_0_var(--_t-color-line-divider)]'
const TAB =
  'jb:inline-flex jb:items-center jb:whitespace-nowrap jb:px-3 jb:py-2 jb:text-sm jb:font-medium jb:select-none ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:-outline-offset-2 jb:focus-visible:outline-2 jb:focus-visible:outline-focus'
const TAB_OFF = 'jb:text-fg-muted jb:hover:text-fg jb:cursor-pointer'
const TAB_ON_H = 'jb:text-fg-accent jb:shadow-[inset_0_-2px_0_0_var(--_t-color-icon-accent)]'
const TAB_ON_V = 'jb:text-fg-accent jb:shadow-[inset_-2px_0_0_0_var(--_t-color-icon-accent)]'
const TAB_DISABLED = 'jb:opacity-(--jimble-opacity-disabled,0.5) jb:cursor-not-allowed'
const PANEL =
  'jb:min-w-0 jb:flex-1 jb:pt-4 jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 jb:focus-visible:outline-focus'

/** Tabs が子（TabList / Tab / TabPanel）へ渡す情報 */
interface TabsContextValue {
  /** 実際に選ばれているタブの value（未指定・不正なら最初の有効なタブ） */
  selected: string | undefined
  /** manual のとき、矢印キーでフォーカスだけ移したタブ（roving tabindex の対象） */
  focused: string | undefined
  activation: TabsActivation
  orientation: TabsOrientation
  label: string | undefined
  /** 存在するパネルの value（aria-controls は、パネルがあるときだけ付ける） */
  panels: ReadonlySet<string>
  tabId(value: string): string
  panelId(value: string): string
  select(value: string): void
  setFocused(value: string | undefined): void
  /** タブ・パネルの増減や disabled の変化を知らせる（並びを数え直す） */
  refresh(): void
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext(component: string): TabsContextValue {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error(`[jimble-ui] ${component} は <Tabs> の中で使ってください。`)
  return ctx
}

/** value を id に使える文字にする（空白などは IDREF を壊すため） */
const toIdPart = (value: string) =>
  [...value].map((c) => (/[A-Za-z0-9_-]/.test(c) ? c : `_${c.codePointAt(0)!.toString(16)}`)).join('')

const ROOT_SELECTOR = '[data-jimble="tabs"]'
/** この Tabs に属する要素（入れ子の Tabs の要素は除く） */
function own<T extends Element>(root: HTMLElement, selector: string): T[] {
  return [...root.querySelectorAll<T>(selector)].filter((el) => el.closest(ROOT_SELECTOR) === root)
}

interface Scan {
  /** 有効なタブの value（DOM の並び順） */
  enabled: string[]
  /** すべてのタブの value */
  all: string[]
  panels: Set<string>
}
const EMPTY_SCAN: Scan = { enabled: [], all: [], panels: new Set() }
const sameScan = (a: Scan, b: Scan) =>
  a.enabled.join('\u0000') === b.enabled.join('\u0000') &&
  a.all.join('\u0000') === b.all.join('\u0000') &&
  [...a.panels].join('\u0000') === [...b.panels].join('\u0000')

export interface TabsProps extends Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'onChange'> {
  /** 選択中のタブの value（制御）。省略・不正な値なら最初の有効なタブ */
  value?: string
  /** 最初に選ぶタブの value（非制御） */
  defaultValue?: string
  /** 利用者の操作で選択が変わった（元の jimble-tab-change） */
  onValueChange?: (value: string) => void
  /** auto: 矢印キーで移動すると切り替わる（既定） / manual: Enter・Space で切り替える */
  activation?: TabsActivation
  /** 並びの向き。vertical では上下の矢印キーで移動する */
  orientation?: TabsOrientation
  /** タブ全体の名前（tablist の aria-label） */
  label?: string
  /** `TabList` と `TabPanel` */
  children?: ReactNode
}

/**
 * タブ（WAI-ARIA の tabs パターン）。`Tab` と `TabPanel` を同じ `value` で対応させる。
 *
 * ```tsx
 * <Tabs label="注文の表示" defaultValue="all">
 *   <TabList>
 *     <Tab value="all">すべて</Tab>
 *     <Tab value="open">未処理</Tab>
 *   </TabList>
 *   <TabPanel value="all">…</TabPanel>
 *   <TabPanel value="open">…</TabPanel>
 * </Tabs>
 * ```
 *
 * 矢印キーで移動し（無効なタブは飛ばす・端で循環・Home / End）、既定では移動と同時に切り替わる。
 * `activation="manual"` なら矢印はフォーカスだけ動かし、Enter / Space で切り替える。
 * root には `data-orientation` が付く。
 */
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  activation = 'auto',
  orientation = 'horizontal',
  label,
  className,
  children,
  ref,
  ...rest
}: TabsProps) {
  const [current, setCurrent] = useControllableState<string | undefined>(value, defaultValue, (next) => {
    if (next !== undefined) onValueChange?.(next)
  })
  const [focused, setFocused] = useState<string | undefined>(undefined)
  const [scan, setScan] = useState<Scan>(EMPTY_SCAN)
  const [version, setVersion] = useState(0)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const baseId = useId()

  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) ref.current = el
    },
    [ref],
  )

  // タブ・パネルの並びと無効の状態を DOM から数える（入れ子の Tabs は除く）
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const tabs = own<HTMLElement>(root, '[role="tab"][data-value]')
    const next: Scan = {
      all: tabs.map((t) => t.dataset.value!),
      enabled: tabs.filter((t) => t.getAttribute('aria-disabled') !== 'true').map((t) => t.dataset.value!),
      panels: new Set(own<HTMLElement>(root, '[role="tabpanel"][data-value]').map((p) => p.dataset.value!)),
    }
    setScan((prev) => (sameScan(prev, next) ? prev : next))
  }, [version])

  const selected =
    current !== undefined && scan.all.includes(current) ? current : (scan.enabled[0] ?? current)

  const refresh = useCallback(() => setVersion((v) => v + 1), [])
  const select = useCallback(
    (next: string) => {
      setFocused(undefined)
      if (next !== selected) setCurrent(next)
    },
    [selected, setCurrent],
  )

  const ctx = useMemo<TabsContextValue>(
    () => ({
      selected,
      focused,
      activation,
      orientation,
      label,
      panels: scan.panels,
      tabId: (v) => `${baseId}-tab-${toIdPart(v)}`,
      panelId: (v) => `${baseId}-panel-${toIdPart(v)}`,
      select,
      setFocused,
      refresh,
    }),
    [selected, focused, activation, orientation, label, scan.panels, baseId, select, refresh],
  )

  return (
    <TabsContext.Provider value={ctx}>
      <div
        {...rest}
        ref={setRef}
        data-jimble="tabs"
        data-part="base"
        data-orientation={orientation}
        className={cx(orientation === 'vertical' ? ROOT_V : ROOT_H, className)}
      >
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export type TabListProps = ComponentPropsWithRef<'div'>

/** タブを並べる領域（role="tablist"）。名前は Tabs の `label`（`aria-label` で上書きできる） */
export function TabList({ className, children, onBlur, ...rest }: TabListProps) {
  const ctx = useTabsContext('TabList')
  const vertical = ctx.orientation === 'vertical'
  // 一覧からフォーカスが出たら、manual で動かしたフォーカスの位置を選択中のタブへ戻す
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    const next = event.relatedTarget as Node | null
    if (!next || !event.currentTarget.contains(next)) ctx.setFocused(undefined)
  }
  return (
    <div
      role="tablist"
      aria-label={ctx.label}
      aria-orientation={ctx.orientation}
      data-part="tablist"
      {...rest}
      onBlur={handleBlur}
      className={cx(vertical ? LIST_V : LIST_H, className)}
    >
      {children}
    </div>
  )
}

export interface TabProps extends Omit<ComponentPropsWithRef<'button'>, 'value' | 'type'> {
  /** 対応する TabPanel の value（必須） */
  value: string
  /** 選べない（矢印キーでも飛ばす）。フォーカスの順からも外れる */
  disabled?: boolean
  /** タブの文字 */
  children?: ReactNode
}

/** 同じ tablist の中の、タブの要素（DOM の並び順。入れ子のタブは除く） */
function tabsIn(list: Element): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>('[role="tab"][data-value]')].filter(
    (t) => t.closest('[role="tablist"]') === list,
  )
}

/** 矢印キー・Home・End の移動先（有効なタブだけを循環する） */
function nextTab(key: string, current: HTMLElement, list: Element, vertical: boolean): HTMLElement | undefined {
  const enabled = tabsIn(list).filter((t) => t.getAttribute('aria-disabled') !== 'true')
  const at = enabled.indexOf(current)
  const prev = vertical ? 'ArrowUp' : 'ArrowLeft'
  const next = vertical ? 'ArrowDown' : 'ArrowRight'
  if (key === next) return enabled[(at + 1) % enabled.length]
  if (key === prev) return enabled[(at - 1 + enabled.length) % enabled.length]
  if (key === 'Home') return enabled[0]
  if (key === 'End') return enabled[enabled.length - 1]
  return undefined
}

const NAV_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])

/** タブ 1 つ（role="tab" のボタン）。`TabList` の中に置く */
export function Tab({ value, disabled = false, className, children, onClick, onKeyDown, ...rest }: TabProps) {
  const ctx = useTabsContext('Tab')
  const { refresh } = ctx
  useLayoutEffect(() => {
    refresh()
    return refresh
  }, [refresh, value, disabled])

  const selected = ctx.selected === value
  const rovingTarget = (ctx.focused ?? ctx.selected) === value
  const hasPanel = ctx.panels.has(value)
  const vertical = ctx.orientation === 'vertical'

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || disabled) return
    ctx.select(value)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    if ((event.key === 'Enter' || event.key === ' ') && ctx.activation === 'manual') {
      event.preventDefault()
      if (!disabled) ctx.select(value)
      return
    }
    if (!NAV_KEYS.has(event.key)) return
    const list = event.currentTarget.closest('[role="tablist"]')
    if (!list) return
    event.preventDefault()
    const target = nextTab(event.key, event.currentTarget, list, vertical)
    const targetValue = target?.dataset.value
    if (!target || targetValue === undefined) return
    if (ctx.activation === 'auto') ctx.select(targetValue)
    else ctx.setFocused(targetValue)
    target.focus()
  }

  return (
    <button
      {...rest}
      type="button"
      role="tab"
      id={ctx.tabId(value)}
      data-value={value}
      data-part="tab"
      data-selected={selected || undefined}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-controls={hasPanel ? ctx.panelId(value) : undefined}
      tabIndex={rovingTarget && !disabled ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cx(TAB, selected ? (vertical ? TAB_ON_V : TAB_ON_H) : TAB_OFF, disabled && TAB_DISABLED, className)}
    >
      {children}
    </button>
  )
}

export interface TabPanelProps extends Omit<ComponentPropsWithRef<'div'>, 'value'> {
  /** 対応する Tab の value（必須） */
  value: string
  /** パネルの中身 */
  children?: ReactNode
}

/** タブのパネル（role="tabpanel"）。選ばれていないパネルは hidden。中身は描画したまま残す */
export function TabPanel({ value, className, children, ...rest }: TabPanelProps) {
  const ctx = useTabsContext('TabPanel')
  const { refresh } = ctx
  useLayoutEffect(() => {
    refresh()
    return refresh
  }, [refresh, value])
  return (
    <div
      role="tabpanel"
      tabIndex={0}
      {...rest}
      id={ctx.panelId(value)}
      aria-labelledby={ctx.tabId(value)}
      data-value={value}
      data-part="panel"
      hidden={ctx.selected !== value}
      className={cx(PANEL, className)}
    >
      {children}
    </div>
  )
}
