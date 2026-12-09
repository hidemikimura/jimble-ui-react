import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { useTranslate } from '../../i18n'
import { magnifyingGlass, spinner } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { getReturnFocusTarget, restoreFocus } from '../../internal/focus'
import { useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import { popModal, pushModal } from '../../internal/modal-stack'
import { renderIcon } from '../../internal/render-icon'
import { lockScroll, unlockScroll } from '../../internal/scroll-lock'
import { useControllableState } from '../../internal/use-controllable'
import {
  CommandRegistryContext,
  orderEntries,
  type CommandItem,
  type CommandRegistry,
  type CommandSelectDetails,
} from './Command'
import {
  CommandEmpty,
  CommandList,
  KBD,
  filterCommands,
  firstEnabled,
  groupRows,
  type CommandPalettePart,
  type Row,
} from './CommandList'
import { useCommandHotkey } from './use-command-hotkey'
import { useCommandLoad, type CommandLoader } from './use-command-load'

/** 閉じた理由。hotkey: ショートカットで閉じた / api: open を false にした・ネイティブで閉じた */
export type CommandPaletteCloseReason = 'escape' | 'backdrop' | 'select' | 'hotkey' | 'api'
/** 開閉が変わろうとした理由（利用者の操作） */
export type CommandPaletteOpenChangeReason = Exclude<CommandPaletteCloseReason, 'api'>

export interface CommandPaletteProps
  extends Omit<ComponentPropsWithRef<'dialog'>, 'children' | 'onSelect' | 'onClose' | 'onCancel' | 'open'> {
  /** 開いているか（制御）。onOpenChange と組で使う */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** 利用者の操作（ショートカット・Esc・背景クリック・選択）で開閉が変わろうとしたとき */
  onOpenChange?: (open: boolean, reason: CommandPaletteOpenChangeReason) => void
  /** 閉じた（元の jimble-close） */
  onClose?: (reason: CommandPaletteCloseReason) => void
  /** コマンドが選ばれた（元の jimble-select）。`details.preventDefault()` すると閉じない・移動しない */
  onSelect?: (value: string, details: CommandSelectDetails) => void
  /** 検索語が変わった（元の jimble-search） */
  onSearch?: (query: string) => void
  /** パレットの名前（読み上げ）。省略すると「コマンド」 */
  label?: string
  /** 入力欄の案内。省略すると「コマンドやページを検索」 */
  placeholder?: string
  /** 開閉のショートカット（例 `mod+k`。`mod` は macOS で ⌘、ほかで Ctrl）。付けたときだけ効く */
  hotkey?: string
  /** コマンドの配列（子の `Command` の後に並ぶ） */
  commands?: CommandItem[]
  /** 検索語からコマンドを返す関数（サーバーで探す）。付けると、子と `commands` は使わない */
  load?: CommandLoader
  /** `load` を呼ぶまでの待ち時間（ミリ秒）。既定は 250 */
  loadDelay?: number
  /** `load` を呼ぶ最小の文字数。既定は 0 */
  loadMinLength?: number
  /** `load` が失敗した（元の jimble-load-error） */
  onLoadError?: (error: unknown) => void
  /** `href` のあるコマンドを選んで閉じたあとの移動（ルーターに渡すなど）。省略すると `location.assign()` */
  onNavigate?: (href: string) => void
  /** 一致するものが無いときの表示。省略すると「一致するものがありません」 */
  empty?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<CommandPalettePart, string>>
  /** `Command` */
  children?: ReactNode
}

const DIALOG =
  'jb:mx-auto jb:mb-auto jb:mt-[12dvh] jb:max-h-[76dvh] jb:max-w-none jb:overflow-visible jb:border-0 jb:bg-transparent jb:p-0 jb:text-fg ' +
  'jb:backdrop:bg-backdrop jb:[width:min(var(--jimble-command-palette-width,40rem),calc(100vw_-_2rem))]'
const PANEL =
  'jb:flex jb:max-h-[76dvh] jb:flex-col jb:overflow-hidden jb:bg-surface-overlay jb:shadow-overlay jb:ring-1 jb:ring-inset jb:ring-line ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:forced-colors:outline-[CanvasText] ' +
  'jb:[border-radius:var(--jimble-command-palette-radius,var(--_t-radius-overlay))]'
const INPUT =
  'jb:min-w-0 jb:flex-1 jb:border-0 jb:bg-transparent jb:py-3 jb:text-base jb:text-fg jb:outline-none jb:placeholder:text-fg-placeholder'
const ANNOUNCE_MS = 2000
const toIdent = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '')

/**
 * コマンドパレット。管理画面のどこからでも、ページや操作を名前で探して実行する、モーダルの検索窓。
 * 中は WAI-ARIA の combobox（入力欄 + 候補の一覧）で、フォーカスは入力欄のまま ↑↓ で候補を選び、Enter で実行する。
 *
 * - コマンドは子の `Command` か、`commands`（配列）で渡す。サーバーで探すなら `load`。
 * - 絞り込みは、全角・半角、大文字・小文字、ひらがな・カタカナを区別しない（`keywords` に読みを書くと、それでも一致）。
 *   名前の先頭に一致するものを先に並べる。
 * - 選ぶと `Command` の `onSelect`、パレットの `onSelect` の順に呼ぶ。`preventDefault()` しなければ閉じ、
 *   `href` があれば閉じたあとに移動する。閉じたあとのフォーカスは開く前の要素へ戻す（移動するときは移動先に任せる）。
 * - `hotkey="mod+k"` を付けると、文書のどこでも、そのキーで開閉する（既定ではなし。入力欄の中では奪わない）。
 * - IME の変換中の Enter・Esc・矢印では動かない。
 *
 * @cssprop [--jimble-command-palette-width=40rem] - 幅（画面の幅を超えない）
 * @cssprop [--jimble-command-palette-radius=var(--jimble-radius-overlay)] - 角丸
 */
export function CommandPalette(props: CommandPaletteProps) {
  const {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onClose,
    onSelect,
    onSearch,
    label,
    placeholder,
    hotkey,
    commands,
    load,
    loadDelay = 250,
    loadMinLength = 0,
    onLoadError,
    onNavigate,
    empty,
    classNames,
    className,
    children,
    ref,
    onClick,
    onPointerDown,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const [open, setOpen] = useControllableState(openProp, defaultOpen)
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const mergedRef = useMergedRef<HTMLDialogElement>(dialogRef, ref)
  const reasonRef = useRef<CommandPaletteCloseReason>('api')
  const returnFocusRef = useRef<Element | null>(null)
  const navigateRef = useRef<string | undefined>(undefined)
  const pointerDownOnBackdrop = useRef(false)
  const openRef = useRef(open)
  openRef.current = open
  const callbacks = useRef({ onOpenChange, onClose, onSelect, onSearch, onNavigate })
  callbacks.current = { onOpenChange, onClose, onSelect, onSearch, onNavigate }

  const uid = toIdent(useId())
  const listId = `jb-cp-${uid}-list`
  const name = label || t('commandPalette.label')

  // ---- 子の Command の登録 ----
  const entries = useRef(new Map<string, Parameters<CommandRegistry['set']>[1]>())
  const [registryVersion, setRegistryVersion] = useState(0)
  const registry = useMemo<CommandRegistry>(
    () => ({
      set: (id, entry) => {
        entries.current.set(id, entry)
        setRegistryVersion((v) => v + 1)
      },
      remove: (id) => {
        entries.current.delete(id)
        setRegistryVersion((v) => v + 1)
      },
    }),
    [],
  )
  const own = useMemo(() => orderEntries(entries.current.values()), [registryVersion])

  // ---- 検索と候補 ----
  const [query, setQuery] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pendingAnnounce = useRef(false)
  const loader = useCommandLoad({
    load,
    delay: loadDelay,
    minLength: loadMinLength,
    onError: onLoadError,
    onSettled: () => (pendingAnnounce.current = true),
  })
  const results = useMemo(
    () => (load ? loader.items : filterCommands([...own, ...(commands ?? [])], query)),
    [load, loader.items, own, commands, query],
  )
  const groups = useMemo(() => groupRows(results), [results])
  const rows = useMemo(() => groups.flatMap(([, r]) => r), [groups])
  // 選んでいる候補は、候補の並びが変わったら先頭（の選べるもの）へ戻す
  const rowsKey = `${query}\u0000${rows.map((r) => r.item.value).join('\u0000')}`
  const [nav, setNav] = useState<{ key: string; index: number }>()
  const activeRow = nav?.key === rowsKey ? nav.index : firstEnabled(rows)
  const active = rows[activeRow]

  const announce = useCallback((text: string) => {
    setAnnouncement(text)
    clearTimeout(announceTimer.current)
    announceTimer.current = setTimeout(() => setAnnouncement(''), ANNOUNCE_MS)
  }, [])
  useEffect(() => () => clearTimeout(announceTimer.current), [])
  // 入力・読み込みのあと、件数を読み上げる
  useEffect(() => {
    if (!pendingAnnounce.current || loader.loading) return
    pendingAnnounce.current = false
    announce(results.length ? t('commandPalette.results', { count: results.length }) : t('commandPalette.empty'))
  }, [results, loader.loading, announce, t])

  // ---- 開閉 ----
  const requestClose = useCallback(
    (reason: CommandPaletteOpenChangeReason) => {
      if (!openRef.current) return
      reasonRef.current = reason
      setOpen(false)
      callbacks.current.onOpenChange?.(false, reason)
    },
    [setOpen],
  )
  const toggleByHotkey = useCallback(() => {
    if (openRef.current) return requestClose('hotkey')
    setOpen(true)
    callbacks.current.onOpenChange?.(true, 'hotkey')
  }, [requestClose, setOpen])
  useCommandHotkey(hotkey, dialogRef, toggleByHotkey)

  // open の状態をネイティブの <dialog> に反映する（唯一の真実は open）
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!open) {
      if (dialog.open) dialog.close()
      return
    }
    if (!dialog.open) {
      reasonRef.current = 'api'
      navigateRef.current = undefined
      setQuery('')
      setNav(undefined)
      if (load) loader.schedule('', true)
      returnFocusRef.current = getReturnFocusTarget()
      dialog.showModal()
      inputRef.current?.focus()
    }
    lockScroll()
    pushModal(dialog)
    return () => {
      unlockScroll()
      popModal(dialog)
    }
  }, [open])

  // 開いたまま取り外されたときも、フォーカスを戻す
  useEffect(() => {
    const dialog = dialogRef.current
    return () => {
      const target = returnFocusRef.current
      queueMicrotask(() => {
        if (dialog && !dialog.isConnected && target) restoreFocus(target)
      })
    }
  }, [])

  // 選んでいる候補を、見える位置へ
  useEffect(() => {
    if (!open || !active) return
    dialogRef.current?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]')?.scrollIntoView?.({
      block: 'nearest',
    })
  }, [open, active])

  const handleClose = () => {
    loader.cancel()
    const reason = reasonRef.current
    reasonRef.current = 'api'
    const target = returnFocusRef.current
    returnFocusRef.current = null
    const href = navigateRef.current
    navigateRef.current = undefined
    // ページを移動するときは、移動先にフォーカスを任せる
    if (!href) queueMicrotask(() => restoreFocus(target))
    callbacks.current.onClose?.(reason)
    if (openRef.current) {
      setOpen(false)
      // ネイティブ側で閉じられた（Esc の繰り返しなど）場合も、状態を揃える
      callbacks.current.onOpenChange?.(false, reason === 'api' ? 'escape' : reason)
    }
    if (!href) return
    if (callbacks.current.onNavigate) callbacks.current.onNavigate(href)
    else location.assign(href)
  }

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    // IME の変換中の Esc は、変換の取り消し（設計書 R6）
    if (ime.isComposing()) return
    requestClose('escape')
  }
  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pointerDownOnBackdrop.current = event.target === dialogRef.current
    onPointerDown?.(event)
  }
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    onClick?.(event)
    const onBackdrop = event.target === dialogRef.current && pointerDownOnBackdrop.current
    pointerDownOnBackdrop.current = false
    if (onBackdrop) requestClose('backdrop')
  }

  // ---- 入力と操作 ----
  const run = (item: CommandItem) => {
    if (item.disabled) return
    let prevented = false
    const details: CommandSelectDetails = {
      item,
      preventDefault: () => (prevented = true),
      get defaultPrevented() {
        return prevented
      },
    }
    item.onSelect?.(item.value, details)
    callbacks.current.onSelect?.(item.value, details)
    if (prevented) return
    navigateRef.current = item.href
    requestClose('select')
  }

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    setQuery(next)
    callbacks.current.onSearch?.(next)
    pendingAnnounce.current = !load
    if (load) loader.schedule(next)
  }

  const move = (step: number) => {
    const enabled = rows.map((r, i) => (r.item.disabled ? -1 : i)).filter((i) => i >= 0)
    if (!enabled.length) return
    const at = enabled.indexOf(activeRow)
    const next = at < 0 ? 0 : (at + step + enabled.length) % enabled.length
    setNav({ key: rowsKey, index: enabled[next]! })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (ime.isComposing(event)) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      move(event.key === 'ArrowDown' ? 1 : -1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (active) run(active.item)
    }
  }

  const hasList = open && rows.length > 0 && !loader.error
  const optionId = (row: Row) => `jb-cp-${uid}-option-${row.index}`
  const renderBody = () => {
    if (!open) return null
    if (loader.loading && !results.length)
      return <CommandEmpty className={classNames?.empty}>{t('common.loading')}</CommandEmpty>
    if (loader.error)
      return (
        <CommandEmpty danger className={classNames?.empty}>
          {t('commandPalette.loadError')}
        </CommandEmpty>
      )
    if (!results.length)
      return <CommandEmpty className={classNames?.empty}>{empty ?? t('commandPalette.empty')}</CommandEmpty>
    return (
      <CommandList
        groups={groups}
        activeIndex={active?.index}
        listId={listId}
        optionId={optionId}
        groupId={(i) => `jb-cp-${uid}-group-${i}`}
        name={name}
        classNames={classNames}
        onHover={(row) => setNav({ key: rowsKey, index: rows.indexOf(row) })}
        onRun={run}
      />
    )
  }

  return (
    <dialog
      aria-label={name}
      {...rest}
      ref={mergedRef}
      data-jimble="command-palette"
      data-part="base"
      className={cx('jimble', DIALOG, classNames?.base, className)}
      onCancel={handleCancel}
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onCompositionStart={ime.handlers.onCompositionStart}
      onCompositionEnd={ime.handlers.onCompositionEnd}
    >
      <div data-part="panel" className={cx(PANEL, classNames?.panel)}>
        <div
          data-part="search"
          className={cx('jb:flex jb:items-center jb:gap-2.5 jb:border-b jb:border-line-divider jb:px-4', classNames?.search)}
        >
          <span aria-hidden="true" className="jb:inline-flex jb:shrink-0 jb:text-fg-muted">
            {renderIcon(magnifyingGlass, 'jb:size-5')}
          </span>
          <input
            ref={inputRef}
            data-part="input"
            className={cx(INPUT, classNames?.input)}
            type="text"
            role="combobox"
            autoComplete="off"
            spellCheck={false}
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={hasList ? listId : undefined}
            aria-activedescendant={hasList && active ? optionId(active) : undefined}
            aria-label={name}
            placeholder={placeholder ?? t('commandPalette.placeholder')}
            value={query}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
          />
          {loader.loading ? (
            <span aria-hidden="true" className="jb:inline-flex jb:shrink-0 jb:text-fg-muted">
              {renderIcon(spinner, 'jb:size-4 jb:motion-safe:animate-spin')}
            </span>
          ) : null}
        </div>
        <div data-part="list" className={cx('jb:max-h-[min(24rem,52dvh)] jb:overflow-auto jb:p-2', classNames?.list)}>
          {renderBody()}
        </div>
        <div
          data-part="footer"
          className={cx(
            'jb:flex jb:flex-wrap jb:items-center jb:gap-x-4 jb:gap-y-1 jb:border-t jb:border-line-divider jb:px-4 jb:py-2 jb:text-xs jb:text-fg-muted',
            classNames?.footer,
          )}
        >
          <span className="jb:inline-flex jb:items-center jb:gap-1">
            <kbd className={KBD}>↑</kbd>
            <kbd className={KBD}>↓</kbd>
            {t('commandPalette.navigate')}
          </span>
          <span className="jb:inline-flex jb:items-center jb:gap-1">
            <kbd className={KBD}>Enter</kbd>
            {t('commandPalette.run')}
          </span>
          <span className="jb:inline-flex jb:items-center jb:gap-1">
            <kbd className={KBD}>Esc</kbd>
            {t('commandPalette.close')}
          </span>
        </div>
        <div role="status" className="jb:sr-only">
          {announcement}
        </div>
      </div>
      {/* 子の Command は登録だけ（描画はしない） */}
      <div hidden>
        <CommandRegistryContext value={registry}>{children}</CommandRegistryContext>
      </div>
    </dialog>
  )
}
