import type { ReactNode } from 'react'
import { warn } from '../../internal/env'

export type ToastVariant = 'info' | 'success' | 'warning' | 'danger'

export interface ToastAction {
  /** ボタンの文字 */
  label: string
  /** 押したときの処理。呼んだあと通知は閉じる */
  onClick?: () => void
}

export interface ToastOptions {
  /** 表示する文言 */
  message: ReactNode
  /** 種別（既定 info） */
  variant?: ToastVariant
  /** 見出し（元の heading） */
  title?: ReactNode
  /** 自動で消えるまでの時間(ms)。0 は自動で消えない。省略時は種別ごと（danger と操作付きは消えない） */
  duration?: number
  /** 閉じるボタン（既定 true） */
  dismissible?: boolean
  /** 操作ボタン。押すと onClick を呼んで通知を閉じる */
  action?: ToastAction
  /** 閉じられた（自動・ボタン・dismiss() のどれでも。元の jimble-dismiss） */
  onDismiss?: () => void
}

/** 表示中の通知 1 件（Toaster が描画する） */
export interface ToastRecord {
  readonly id: string
  readonly message: ReactNode
  readonly variant: ToastVariant
  readonly title?: ReactNode
  /** 実際の表示時間(ms)。0 は自動で消えない */
  readonly duration: number
  readonly dismissible: boolean
  readonly action?: ToastAction
}

export interface ToastHandle {
  /** 通知の id */
  readonly id: string
  /** 通知を閉じる */
  dismiss(): void
}

type ShortcutOptions = Omit<ToastOptions, 'message' | 'variant'>
type Shortcut = (message: ReactNode, options?: ShortcutOptions) => ToastHandle

/** toast.success('...') などの近道 */
export interface Toast {
  (input: string | ToastOptions): ToastHandle
  info: Shortcut
  success: Shortcut
  warning: Shortcut
  danger: Shortcut
  /** id の通知を閉じる */
  dismiss(id: string): void
  /** すべての通知を閉じる */
  dismissAll(): void
}

/** 自動で消えるまでの既定の時間(ms)。0 は自動で消えない */
const DEFAULT_DURATION: Record<ToastVariant, number> = {
  info: 5000,
  success: 5000,
  warning: 8000,
  danger: 0,
}

interface Timer {
  handle: ReturnType<typeof setTimeout> | undefined
  remaining: number
  startedAt: number
}

interface ToastStore {
  toasts: readonly ToastRecord[]
  timers: Map<string, Timer>
  onDismiss: Map<string, () => void>
  listeners: Set<() => void>
  /** 置かれている Toaster の数（0 なら toast() で警告する） */
  toasters: number
  seq: number
}

// 複数のバンドルに分かれても状態を共有できるよう、グローバルに 1 つだけ持つ
const KEY = Symbol.for('jimble-ui-react.toast')
const store = ((globalThis as Record<symbol, unknown>)[KEY] ??= {
  toasts: [],
  timers: new Map(),
  onDismiss: new Map(),
  listeners: new Set(),
  toasters: 0,
  seq: 0,
} satisfies ToastStore) as ToastStore

function emit() {
  for (const listener of store.listeners) listener()
}

/** useSyncExternalStore 用の購読 */
export function subscribeToasts(listener: () => void): () => void {
  store.listeners.add(listener)
  return () => {
    store.listeners.delete(listener)
  }
}
/** useSyncExternalStore 用の現在値（変更のたびに新しい配列） */
export function getToasts(): readonly ToastRecord[] {
  return store.toasts
}
const EMPTY: readonly ToastRecord[] = []
export function getServerToasts(): readonly ToastRecord[] {
  return EMPTY
}

/** Toaster が置かれた / 外れたことを記録する。戻り値で解除 */
export function registerToaster(): () => void {
  store.toasters++
  if (store.toasters > 1) warn('Toaster', 'Toaster は 1 つだけ置いてください（通知が重複して表示されます）。')
  return () => {
    store.toasters--
  }
}

function startTimer(id: string) {
  const timer = store.timers.get(id)
  if (!timer || timer.handle || timer.remaining <= 0) return
  timer.startedAt = Date.now()
  timer.handle = setTimeout(() => dismiss(id), timer.remaining)
}

/** 自動で消えるまでの時間を止める（マウスが乗った・フォーカスが入った） */
export function pauseToast(id: string): void {
  const timer = store.timers.get(id)
  if (!timer?.handle) return
  clearTimeout(timer.handle)
  timer.handle = undefined
  timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt))
}
/** 止めていた時間を、残りから再開する */
export function resumeToast(id: string): void {
  startTimer(id)
}

function dismiss(id: string): void {
  const timer = store.timers.get(id)
  if (timer?.handle) clearTimeout(timer.handle)
  store.timers.delete(id)
  if (!store.toasts.some((t) => t.id === id)) return
  store.toasts = store.toasts.filter((t) => t.id !== id)
  const onDismiss = store.onDismiss.get(id)
  store.onDismiss.delete(id)
  emit()
  onDismiss?.()
}

function dismissAll(): void {
  for (const t of store.toasts) dismiss(t.id)
}

/**
 * 通知を表示する。文字列だけを渡すこともできる。描画には、アプリに 1 つ置いた `<Toaster />` が要る。
 *
 * ```tsx
 * toast('保存しました')
 * toast({ message: '削除できません', variant: 'danger' })
 * ```
 */
function show(input: string | ToastOptions): ToastHandle {
  const o: ToastOptions = typeof input === 'string' ? { message: input } : input
  const variant: ToastVariant = o.variant && o.variant in DEFAULT_DURATION ? o.variant : 'info'
  // 操作がある通知は、押す前に消えてはいけない
  const duration = o.duration ?? (o.action ? 0 : DEFAULT_DURATION[variant])
  const id = `jb-toast-${++store.seq}`
  if (store.toasters === 0) {
    warn('toast', '<Toaster /> が置かれていないため、通知は表示されません。アプリのどこかに 1 つ置いてください。')
  }
  const record: ToastRecord = {
    id,
    message: o.message,
    variant,
    title: o.title,
    duration,
    dismissible: o.dismissible !== false,
    action: o.action,
  }
  store.toasts = [...store.toasts, record]
  if (o.onDismiss) store.onDismiss.set(id, o.onDismiss)
  store.timers.set(id, { handle: undefined, remaining: duration, startedAt: 0 })
  startTimer(id)
  emit()
  return { id, dismiss: () => dismiss(id) }
}

const shortcut =
  (variant: ToastVariant): Shortcut =>
  (message, options = {}) =>
    show({ ...options, message, variant })

export const toast: Toast = Object.assign(show, {
  info: shortcut('info'),
  success: shortcut('success'),
  warning: shortcut('warning'),
  danger: shortcut('danger'),
  dismiss,
  dismissAll,
})
