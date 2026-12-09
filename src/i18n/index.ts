import { useCallback, useSyncExternalStore } from 'react'
import { DEV } from '../internal/env'
import ja, { type Locale, type MessageKey, type MessageParams, type MessageValue } from './messages'

export type { Locale, MessageKey, MessageParams, MessageValue }

interface I18nState {
  locale: string
  messages: Record<string, MessageValue>
  version: number
  listeners: Set<() => void>
}

// 複数のバンドルに分かれても状態を共有できるよう、グローバルに 1 つだけ持つ
const KEY = Symbol.for('jimble-ui-react.i18n')
const state = ((globalThis as Record<symbol, unknown>)[KEY] ??= {
  locale: ja.$locale,
  messages: { ...ja } as Record<string, MessageValue>,
  version: 0,
  listeners: new Set(),
} satisfies I18nState) as I18nState

function notify() {
  state.version++
  for (const listener of state.listeners) listener()
}

/** 言語を切り替える。足りないキーは日本語のまま。以降、全コンポーネントが再描画される */
export function setLocale(dict: Locale): void {
  state.locale = dict.$locale
  state.messages = { ...ja, ...dict } as Record<string, MessageValue>
  notify()
}

/** 一部の文言だけ上書きする（現在の言語に対してマージ） */
export function setMessages(partial: Partial<Record<MessageKey, MessageValue>>): void {
  state.messages = { ...state.messages, ...partial } as Record<string, MessageValue>
  notify()
}

/** 現在の言語タグ（BCP 47）。Intl の書式にも使う */
export function getLocale(): string {
  return state.locale
}

/** 文言を現在の言語で返す。`{name}` を params で置き換える */
export function translate(key: MessageKey, params: MessageParams = {}): string {
  const value = state.messages[key]
  if (value === undefined) {
    if (DEV) console.warn(`[jimble-ui] 未定義の文言キー: ${key}`)
    return key
  }
  if (typeof value === 'function') return value(params)
  return value.replace(/\{(\w+)\}/g, (m, name: string) => String(params[name] ?? m))
}

/** ロケール変更の購読。戻り値で解除する */
export function onLocaleChange(listener: () => void): () => void {
  state.listeners.add(listener)
  return () => {
    state.listeners.delete(listener)
  }
}

const getVersion = () => state.version

/** 部品の中で文言を引くフック。言語が変わると再描画される */
export function useTranslate(): (key: MessageKey, params?: MessageParams) => string {
  const version = useSyncExternalStore(onLocaleChange, getVersion, getVersion)
  // version が変わるたびに新しい関数を返し、依存する memo を更新させる
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback((key: MessageKey, params?: MessageParams) => translate(key, params), [version])
}
