// AppShell の内部のフック（公開しない）。画面幅の判定・細いサイドバーの「のぞき見」・固定ヘッダーのフォーカス補正。
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type RefObject,
} from 'react'

/** サイドバーを常時表示する幅（Tailwind の md: と同じ 48rem） */
export const WIDE_QUERY = '(min-width: 48rem)'
/** 細いサイドバーにマウスを重ねてから広がるまで / 離れてから戻るまで(ms)。通り過ぎただけでは広げない */
export const PEEK_OPEN_DELAY = 80
export const PEEK_CLOSE_DELAY = 150
/** フォーカス補正で、固定ヘッダーの下端から空ける距離(px) */
const FOCUS_SCROLL_MARGIN = 8

function subscribeWide(onChange: () => void): () => void {
  const mql = window.matchMedia(WIDE_QUERY)
  mql.addEventListener?.('change', onChange)
  return () => mql.removeEventListener?.('change', onChange)
}
const getWide = () => window.matchMedia(WIDE_QUERY).matches
// サーバーでは広い画面として描く（狭い画面ではサイドバーは CSS の md: で隠れるので、崩れない）
const getServerWide = () => true

/** 広い画面（48rem 以上）か。matchMedia の変化に追従する */
export function useWideScreen(): boolean {
  return useSyncExternalStore(subscribeWide, getWide, getServerWide)
}

/** 要素がキーボードのフォーカス（:focus-visible）か。未対応の環境では false */
function isFocusVisible(el: Element | null): boolean {
  try {
    return !!el?.matches(':focus-visible')
  } catch {
    return false
  }
}

export interface SidebarPeekHandlers {
  onPointerEnter: (event: PointerEvent<HTMLElement>) => void
  onPointerLeave: () => void
  onFocus: () => void
  onBlur: () => void
}

/**
 * 細いサイドバーの「のぞき見」。マウスを重ねる・キーボードでフォーカスすると広げる。
 * 広げるのは少し待ち（通り過ぎただけでは広げない）、戻すのも少し待つ。タッチのホバーでは広げない。
 */
export function useSidebarPeek(
  rail: boolean,
  sidebarRef: RefObject<HTMLElement | null>,
): { peek: boolean; handlers: SidebarPeekHandlers } {
  const [peek, setPeekState] = useState(false)
  const peekRef = useRef(false)
  const railRef = useRef(rail)
  railRef.current = rail
  const hovering = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const setPeek = useCallback((next: boolean) => {
    peekRef.current = next
    setPeekState(next)
  }, [])

  const sync = useCallback(() => {
    clearTimeout(timer.current)
    if (!railRef.current) {
      // 細い表示でなくなったら、広げて見せる理由もなくなる
      if (peekRef.current) setPeek(false)
      return
    }
    const sidebar = sidebarRef.current
    // フォーカスで広げるのは、キーボードで入ったとき(:focus-visible)だけ。マウスでクリックしたボタンに
    // フォーカスが残っていても、マウスが離れたら戻す
    const active = document.activeElement
    const focused = !!sidebar && !!active && sidebar.contains(active) && isFocusVisible(active)
    const want = hovering.current || focused
    if (want === peekRef.current) return
    const delay = !want ? PEEK_CLOSE_DELAY : focused ? 0 : PEEK_OPEN_DELAY
    if (delay === 0) setPeek(want)
    else timer.current = setTimeout(() => setPeek(want), delay)
  }, [setPeek, sidebarRef])

  useEffect(() => {
    sync()
  }, [rail, sync])
  useEffect(() => () => clearTimeout(timer.current), [])

  const handlers: SidebarPeekHandlers = {
    onPointerEnter: (event) => {
      // タッチは、タップでそのまま項目を開く。広げるのはボタンで
      if (event.pointerType === 'touch') return
      hovering.current = true
      sync()
    },
    onPointerLeave: () => {
      hovering.current = false
      sync()
    },
    // フォーカスが移り終わってから判定する（blur の時点では、まだ前の要素にフォーカスがある）
    onFocus: () => queueMicrotask(sync),
    onBlur: () => queueMicrotask(sync),
  }
  return { peek: rail && peek, handlers }
}

/** トップレイヤー（開いているモーダルの dialog・popover）の中か。そこは固定ヘッダーより前面にあって隠れない */
function inTopLayer(el: Element): boolean {
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (node instanceof HTMLDialogElement && node.open) return true
    if (node.hasAttribute('popover')) {
      try {
        if (node.matches(':popover-open')) return true
      } catch {
        // :popover-open に未対応の環境
      }
    }
  }
  return false
}

/**
 * 固定ヘッダーの下にフォーカスが隠れないよう、スクロールを補正する（WCAG 2.4.11）。
 * root の focus（focusin）で、フォーカスされた要素を渡して呼ぶ。
 */
export function keepFocusVisible(target: EventTarget, header: HTMLElement | null): void {
  if (!header || !(target instanceof Element)) return
  // ヘッダーの中は、固定で隠れない（上端は、いつもヘッダーの下端より上にあるので、補正すると動いてしまう）
  if (header.contains(target)) return
  // select の一覧・ドロワーなどの中にフォーカスが移ったときに、補正すると、ページが動いてしまう
  if (inTopLayer(target)) return
  const rect = target.getBoundingClientRect()
  const limit = header.getBoundingClientRect().bottom
  // 画面に収まらない要素（本文 main 自身など）は、上端を見せようとしない。
  // 本文のクリックで main にフォーカスが移るたびに、先頭まで戻ってしまう
  if (rect.height > window.innerHeight - limit) return
  if (rect.top < limit) window.scrollBy({ top: rect.top - limit - FOCUS_SCROLL_MARGIN })
}
