// 表示の設定（ライト・ダーク、余白の段階、言語）。ページを移っても同じ設定で見られるよう、ブラウザに覚えておく。
// iframe の例（frame.tsx）も、同じ値を読む。
import { setLocale } from '@hidemikimura/jimble-ui-react'
import en from '@hidemikimura/jimble-ui-react/locales/en'
// 日本語（既定）の辞書は公開していないので、サイトの中だけ、ソースから読む（日本語へ戻すため）
import ja from '../../src/i18n/messages'

export type Scheme = 'light dark' | 'light' | 'dark'
export type Density = 'compact' | 'default' | 'comfortable' | 'spacious'
export type Lang = 'ja' | 'en'

export interface Settings {
  scheme: Scheme
  density: Density
  lang: Lang
}

const KEYS = { scheme: 'docs-scheme', density: 'docs-density', lang: 'docs-lang' } as const
const DEFAULTS: Settings = { scheme: 'light dark', density: 'default', lang: 'ja' }
export const EVENT = 'docs-settings-change'

function read<K extends keyof Settings>(key: K, allowed: readonly Settings[K][]): Settings[K] {
  try {
    const v = localStorage.getItem(KEYS[key])
    if (v && (allowed as readonly string[]).includes(v)) return v as Settings[K]
  } catch {
    // 保存できない環境では既定
  }
  return DEFAULTS[key]
}

export const SCHEMES: readonly Scheme[] = ['light dark', 'light', 'dark']
export const DENSITIES: readonly Density[] = ['compact', 'default', 'comfortable', 'spacious']
export const LANGS: readonly Lang[] = ['ja', 'en']

export function loadSettings(): Settings {
  return { scheme: read('scheme', SCHEMES), density: read('density', DENSITIES), lang: read('lang', LANGS) }
}

/** 設定を文書に当てる（color-scheme・data-jimble-density・部品の言語） */
export function applySettings(s: Settings, doc: Document = document): void {
  doc.documentElement.style.colorScheme = s.scheme
  doc.documentElement.dataset.jimbleDensity = s.density
  doc.documentElement.lang = s.lang
  setLocale(s.lang === 'en' ? en : ja)
}

export function saveSettings(s: Settings): void {
  try {
    for (const k of Object.keys(KEYS) as (keyof Settings)[]) localStorage.setItem(KEYS[k], s[k])
  } catch {
    // 保存できなくても、切り替えは動く
  }
  window.dispatchEvent(new Event(EVENT))
}
