// デュアルリストボックスの純粋な計算（行の一覧・範囲選択・並べ替え）。公開 API ではない。
import { matches } from '../../internal/text-match'

/** 左（未選択）か右（選択済み）か */
export type Side = 'available' | 'selected'

/** 項目 1 件（元の ComboboxItem） */
export interface DualListboxItem {
  /** 送信される値 */
  value: string
  /** 表示する名前（絞り込みの対象） */
  label: string
  /** 読みなど、絞り込みに使う語（空白・カンマ区切り） */
  keywords?: string
  /** 選べない（移せない） */
  disabled?: boolean
  /** 見出し付きにまとめるグループ名 */
  group?: string
}

export type MatchMode = 'contains' | 'starts-with'

export interface RowsOptions {
  items: readonly DualListboxItem[]
  values: readonly string[]
  query: string
  match: MatchMode
  searchGroup: boolean
  grouped: boolean
}

/** 値の重複を落とす（最初のものを残す） */
export function uniqueItems(items: readonly DualListboxItem[]): DualListboxItem[] {
  const seen = new Set<string>()
  return items.filter((i) => (seen.has(i.value) ? false : (seen.add(i.value), true)))
}

/** 片側の行（絞り込み・グループの並びを反映した表示順） */
export function rowsOf(side: Side, options: RowsOptions): DualListboxItem[] {
  const { items, values, query, match, searchGroup, grouped } = options
  const chosen = new Set(values)
  const base =
    side === 'available'
      ? items.filter((i) => !chosen.has(i.value))
      : values.map((v) => items.find((i) => i.value === v) ?? { value: v, label: v })
  const filtered = query.trim()
    ? base.filter(
        (i) =>
          matches(query, i.label, i.keywords ?? '', match) ||
          (searchGroup && !!i.group && matches(query, i.group, '', match)),
      )
    : base
  if (!grouped) return filtered
  // 同じグループを、最初に現れた位置でまとめる（矢印キーの移動順と表示順を一致させる）
  const order: string[] = []
  const byGroup = new Map<string, DualListboxItem[]>()
  for (const i of filtered) {
    const g = i.group ?? ''
    const list = byGroup.get(g)
    if (list) list.push(i)
    else {
      byGroup.set(g, [i])
      order.push(g)
    }
  }
  return order.flatMap((g) => byGroup.get(g) ?? [])
}

/** 連続する同じグループをまとめたブロック */
export function blocksOf(rows: readonly DualListboxItem[]): { group: string; rows: DualListboxItem[] }[] {
  const blocks: { group: string; rows: DualListboxItem[] }[] = []
  for (const r of rows) {
    const g = r.group ?? ''
    const last = blocks[blocks.length - 1]
    if (last && last.group === g) last.rows.push(r)
    else blocks.push({ group: g, rows: [r] })
  }
  return blocks
}

/** from から to までの値（端を含む） */
export function rangeOf(rows: readonly string[], from: string, to: string): string[] {
  const a = rows.indexOf(from)
  const b = rows.indexOf(to)
  if (a < 0 || b < 0) return []
  return rows.slice(Math.min(a, b), Math.max(a, b) + 1)
}

/** picked のブロックを 1 つ上 / 下へ動かした新しい配列。動かせなければ null */
export function shiftValues(values: readonly string[], picked: readonly string[], dir: -1 | 1): string[] | null {
  const next = [...values]
  const set = new Set(picked)
  let changed = false
  const indexes = next.map((_, i) => i)
  for (const i of dir < 0 ? indexes : indexes.reverse()) {
    const j = i + dir
    const here = next[i]
    const there = next[j]
    if (here !== undefined && there !== undefined && set.has(here) && !set.has(there)) {
      next[i] = there
      next[j] = here
      changed = true
    }
  }
  return changed ? next : null
}

/** value を target の前 / 後へ動かした新しい配列。変わらなければ null */
export function moveTo(values: readonly string[], value: string, target: string, after: boolean): string[] | null {
  if (value === target) return null
  const rest = values.filter((v) => v !== value)
  const at = rest.indexOf(target)
  if (at < 0) return null
  const next = [...rest.slice(0, after ? at + 1 : at), value, ...rest.slice(after ? at + 1 : at)]
  return next.join('\0') === values.join('\0') ? null : next
}
