// コンボボックスの公開型と、行（候補）の組み立て（元の jimble-combobox.ts の #visible / #createRow / #rows）。
import { fold, matches } from '../../internal/text-match'

/** 候補・選択中の項目 */
export interface ComboboxItem {
  /** 送信される値 */
  value: string
  /** 表示する文字 */
  label: string
  /** 絞り込みで一致させる追加の語（読みなど）。空白・カンマ区切り */
  keywords?: string
  disabled?: boolean
  /** グループ名。同じ名前の項目が見出し付きでまとまる */
  group?: string
}

/** 一致のさせ方。`contains`（含む・既定）または `starts-with`（前方一致） */
export type ComboboxMatch = 'contains' | 'starts-with'
/** 絞り込みの関数。true なら候補に残す */
export type ComboboxFilter = (query: string, item: ComboboxItem) => boolean
/** 検索語から候補を返す関数（同期でも、サーバーへの問い合わせなど非同期でもよい）。`signal` は古い検索で中止される */
export type ComboboxLoader = (query: string, signal: AbortSignal) => ComboboxItem[] | Promise<ComboboxItem[]>
/** 一覧にない文字から項目を作る関数。`null` を返すと追加しない */
export type ComboboxCreator = (text: string) => ComboboxItem | null | Promise<ComboboxItem | null>

/** 一覧の 1 行。`create` は「〜を追加」の行 */
export interface Row {
  key: string
  item: ComboboxItem
  create?: boolean
}
export const CREATE_KEY = '\u0000create'

/** 値の重複を除く（先のものを優先） */
export function dedupe(items: readonly ComboboxItem[]): ComboboxItem[] {
  const seen = new Set<string>()
  return items.filter((i) => (seen.has(i.value) ? false : (seen.add(i.value), true)))
}

export interface BuildRowsInput {
  /** 選択肢（children・items・追加した項目。重複除去済み） */
  local: readonly ComboboxItem[]
  /** load の結果（load があるときはこれだけを出す） */
  loaded: readonly ComboboxItem[]
  /** load を使っているか */
  hasLoad: boolean
  /** 入力欄の文字 */
  text: string
  /** 利用者が文字を入力中か（false なら絞り込まない） */
  typing: boolean
  filter: ComboboxFilter | undefined
  match: ComboboxMatch
  searchGroup: boolean
  creatable: boolean
}

/** いま候補に出す項目 */
function visibleItems(input: BuildRowsInput): readonly ComboboxItem[] {
  if (input.hasLoad) return input.loaded
  const query = input.text.trim()
  if (!input.typing || !query) return input.local
  return input.local.filter((o) =>
    input.filter
      ? input.filter(input.text, o)
      : matches(input.text, o.label, o.keywords, input.match) ||
        (input.searchGroup && !!o.group && matches(input.text, o.group, '', input.match)),
  )
}

/** 一覧にない文字を追加するための行（入力があり、同じ表示・値の項目が無いとき） */
function createRow(input: BuildRowsInput): Row | undefined {
  const text = input.text.trim()
  if (!input.creatable || !input.typing || !text) return undefined
  const f = fold(text)
  const known = [...input.local, ...input.loaded]
  if (known.some((i) => fold(i.label) === f || fold(i.value) === f)) return undefined
  return { key: CREATE_KEY, item: { value: text, label: text }, create: true }
}

/** 表示する行。同じグループを最初に現れた位置でまとめる（矢印キーの移動順と表示順を一致させる） */
export function buildRows(input: BuildRowsInput): Row[] {
  const order: string[] = []
  const byGroup = new Map<string, Row[]>()
  for (const item of visibleItems(input)) {
    const g = item.group ?? ''
    const list = byGroup.get(g)
    if (list) list.push({ key: item.value, item })
    else {
      byGroup.set(g, [{ key: item.value, item }])
      order.push(g)
    }
  }
  const grouped = order.flatMap((g) => byGroup.get(g) ?? [])
  const extra = createRow(input)
  return extra ? [...grouped, extra] : grouped
}

/** 選べない行か（無効、または上限に達していて未選択） */
export function isRowDisabled(row: Row, values: readonly string[], atMax: boolean): boolean {
  return !!row.item.disabled || (atMax && (!!row.create || !values.includes(row.key)))
}

/** 連続する同じグループの行をブロックにまとめる（描画用） */
export function toBlocks(rows: readonly Row[]): { group: string; rows: Row[] }[] {
  const blocks: { group: string; rows: Row[] }[] = []
  for (const r of rows) {
    const g = r.item.group ?? ''
    const last = blocks[blocks.length - 1]
    if (last && last.group === g) last.rows.push(r)
    else blocks.push({ group: g, rows: [r] })
  }
  return blocks
}
