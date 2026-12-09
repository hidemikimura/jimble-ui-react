// 木の構造（React の children から作る索引）と、選択・チェックの純粋な計算。公開 API ではない。
import { Children, Fragment, isValidElement, type ReactNode } from 'react'

/** 木の選び方。none は開閉だけ、single は 1 つ、multiple はチェックボックスで付け外し */
export type TreeSelection = 'none' | 'single' | 'multiple'
/** チェックボックスの状態（multiple） */
export type TreeCheckState = 'true' | 'false' | 'mixed'
/** multiple の値に入れる項目。all は付いている項目すべて（親も）、leaves は子の無い項目だけ */
export type TreeCheckedValues = 'all' | 'leaves'

/** 索引の 1 項目 */
export interface TreeNode {
  value: string
  label: string
  disabled: boolean
  lazy: boolean
  defaultExpanded: boolean
  parent: string | undefined
  kids: readonly string[]
  level: number
  posinset: number
  setsize: number
}

export interface TreeIndex {
  nodes: ReadonlyMap<string, TreeNode>
  roots: readonly string[]
  /** すべての値（文書の順） */
  order: readonly string[]
  /** 値が重複していた項目 */
  duplicates: readonly string[]
}

/** 索引を作るときに、TreeItem の props から読むもの */
export interface TreeItemShape {
  value?: string
  label: string
  disabled?: boolean
  lazy?: boolean
  defaultExpanded?: boolean
  children?: ReactNode
}

/** 項目の値（value、無ければ label） */
export const itemValueOf = (p: Pick<TreeItemShape, 'value' | 'label'>): string => p.value || p.label || ''

/** children から、type が itemType の要素を集める（Fragment・配列は展開する） */
export function collectItems(children: ReactNode, itemType: unknown): TreeItemShape[] {
  const found: TreeItemShape[] = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) {
      found.push(...collectItems((child.props as { children?: ReactNode }).children, itemType))
    } else if (child.type === itemType) {
      found.push(child.props as TreeItemShape)
    }
  })
  return found
}

/** children（TreeItem の入れ子）から索引を作る */
export function buildIndex(children: ReactNode, itemType: unknown): TreeIndex {
  const nodes = new Map<string, TreeNode>()
  const order: string[] = []
  const duplicates: string[] = []
  const walk = (list: TreeItemShape[], parent: string | undefined, level: number): string[] => {
    const values: string[] = []
    list.forEach((props, i) => {
      const value = itemValueOf(props)
      if (nodes.has(value)) {
        duplicates.push(value)
        return
      }
      const node: TreeNode = {
        value,
        label: props.label ?? '',
        disabled: !!props.disabled,
        lazy: !!props.lazy,
        defaultExpanded: !!props.defaultExpanded,
        parent,
        kids: [],
        level,
        posinset: i + 1,
        setsize: list.length,
      }
      nodes.set(value, node)
      order.push(value)
      values.push(value)
      nodes.set(value, { ...node, kids: walk(collectItems(props.children, itemType), value, level + 1) })
    })
    return values
  }
  const roots = walk(collectItems(children, itemType), undefined, 1)
  return { nodes, roots, order, duplicates }
}

/** 開閉できるか（子があるか、まだ読み込んでいない） */
export const isExpandable = (node: TreeNode | undefined): boolean => !!node && (node.lazy || node.kids.length > 0)

/** 表示中の項目（祖先がすべて開いている。文書の順） */
export function visibleOf(index: TreeIndex, expanded: ReadonlySet<string>): string[] {
  const out: string[] = []
  const walk = (list: readonly string[]) => {
    for (const v of list) {
      out.push(v)
      if (expanded.has(v)) walk(index.nodes.get(v)?.kids ?? [])
    }
  }
  walk(index.roots)
  return out
}

/** 子孫の値（文書の順） */
export function descendantsOf(index: TreeIndex, value: string): string[] {
  const out: string[] = []
  const walk = (v: string) => {
    for (const k of index.nodes.get(v)?.kids ?? []) {
      out.push(k)
      walk(k)
    }
  }
  walk(value)
  return out
}

/** 付いている親の子孫を付け、子がすべて付いている親を付け、一部だけの親を外す（新しい Set） */
export function normalizeChecked(index: TreeIndex, checked: ReadonlySet<string>): Set<string> {
  const next = new Set(checked)
  for (const v of index.order) {
    const parent = index.nodes.get(v)?.parent
    if (parent !== undefined && next.has(parent)) next.add(v)
  }
  for (const v of [...index.order].reverse()) {
    const kids = index.nodes.get(v)?.kids ?? []
    if (!kids.length) continue
    if (kids.every((k) => next.has(k))) next.add(v)
    else next.delete(v)
  }
  return next
}

export function checkStateOf(index: TreeIndex, checked: ReadonlySet<string>, value: string): TreeCheckState {
  if (checked.has(value)) return 'true'
  return descendantsOf(index, value).some((d) => checked.has(d)) ? 'mixed' : 'false'
}

/** 項目を付け外しした新しい Set（無効な子孫は変えない。祖先は子の状態から決め直す） */
export function toggleChecked(index: TreeIndex, checked: ReadonlySet<string>, value: string): Set<string> {
  const on = checkStateOf(index, checked, value) !== 'true'
  const next = new Set(checked)
  for (const v of [value, ...descendantsOf(index, value)]) {
    if (v !== value && index.nodes.get(v)?.disabled) continue
    if (on) next.add(v)
    else next.delete(v)
  }
  for (let p = index.nodes.get(value)?.parent; p !== undefined; p = index.nodes.get(p)?.parent) next.delete(p)
  return normalizeChecked(index, next)
}

/** 内部の状態（付いている値すべて）から、外へ出す値を作る */
export function valuesOf(
  index: TreeIndex,
  checked: ReadonlySet<string>,
  selection: TreeSelection,
  checkedValues: TreeCheckedValues,
): string[] {
  if (selection === 'none') return []
  if (selection === 'single') return [...checked].slice(0, 1)
  const on = index.order.filter((v) => checked.has(v))
  return checkedValues === 'leaves' ? on.filter((v) => !index.nodes.get(v)?.kids.length) : on
}

/** 外から渡された値を、内部の状態（付いている値すべて）にする */
export function checkedFrom(index: TreeIndex, values: readonly string[], selection: TreeSelection): Set<string> {
  if (selection === 'none') return new Set()
  if (selection === 'single') return new Set(values.slice(0, 1))
  return normalizeChecked(index, new Set(values))
}
