// テーマ調整パネルの、DOM に依存しない計算（段階の作り方・検索・知らせる文言）
import type { Entry, Group } from '../catalog'

/** 段階の割合（基準色 600 を、白・黒と混ぜて作る）。あくまで出発点で、あとで一つずつ直してよい */
export const MIX: Readonly<Record<number, readonly [number, 'white' | 'black']>> = {
  50: [8, 'white'],
  100: [16, 'white'],
  200: [32, 'white'],
  300: [52, 'white'],
  400: [76, 'white'],
  500: [90, 'white'],
  700: [82, 'black'],
  800: [64, 'black'],
  900: [48, 'black'],
  950: [34, 'black'],
}

/** 600 の色（base）から作る、段階の値の一覧。600 自身は base を書く */
export function scaleOverrides(scale: string, entries: readonly Entry[], base: string): [string, string][] {
  const mixed = entries.flatMap(({ name }): [string, string][] => {
    const mix = MIX[Number(name.split('-').pop())]
    return mix ? [[name, `color-mix(in oklab, ${base} ${mix[0]}%, ${mix[1]})`]] : []
  })
  return [...mixed, [`--jimble-color-${scale}-600`, base]]
}

/** 検索語に合うか（名前・ラベル。大文字小文字を区別しない） */
export function matchesQuery(entry: Entry, query: string): boolean {
  const q = query.trim().toLowerCase()
  return !q || entry.label.toLowerCase().includes(q) || entry.name.toLowerCase().includes(q)
}

export const countEntries = (catalog: readonly Group[]): number =>
  catalog.reduce((n, g) => n + g.entries.length, 0)

/** 色選択は不透明な色しか返さない。透けぐあいの変数を持つ色は、その変数をかけて書く */
export function pickedColorValue(entry: Entry, picked: string): string {
  return entry.withOpacity && picked
    ? `color-mix(in oklab, ${picked} var(${entry.withOpacity}, 50%), transparent)`
    : picked
}

export interface DarkResult {
  made: number
  kept: number
  fixed: number
  failed: number
}

export interface Notice {
  message: string
  variant: 'info' | 'success' | 'warning' | 'danger'
}

/** 「ライトからダークを作る」のあとに知らせる文言 */
export function darkNotice({ made, kept, fixed, failed }: DarkResult): Notice {
  return {
    message:
      `ライトの色から、ダークの色を作りました（${made} 個）。` +
      (kept ? `手で直したダークの色 ${kept} 個は、そのままです。` : '') +
      (fixed ? `コントラストのために、${fixed} 個の明るさを直しました。` : '') +
      (failed ? `${failed} 件の組み合わせが基準に届きません。「コントラスト」ページで確かめてください。` : ''),
    variant: failed ? 'warning' : 'success',
  }
}

export const scaleNotice = (scale: string): Notice => ({
  message: `${scale} の段階を、600 の色から作りました。一つずつ直せます。`,
  variant: 'info',
})

export const copiedNotice = (count: number): Notice => ({
  message: `theme.css 全体をコピーしました（${count} 件の変更を反映）。theme.css の中身を、これで置き換えてください（末尾に足さない）。`,
  variant: 'success',
})

export const COPY_FAILED_NOTICE: Notice = { message: 'コピーできませんでした。', variant: 'danger' }
