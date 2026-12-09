/** ページ番号の並びの要素。省略は 'ellipsis' */
export type PageRangeItem = number | 'ellipsis'

/** 先頭・末尾・現在・省略 2 つ（現在の前後の数 siblings を除く）の項目数 */
const FIXED_ITEMS = 5

/**
 * 表示するページ番号の並び（元の pageRange と同じ計算）。先頭・末尾・現在の前後を残して省略する。
 * 省略が出るときの項目数は、どのページでも `siblings * 2 + 5` で一定。
 */
export function pageRange(page: number, total: number, siblings: number): PageRangeItem[] {
  const count = siblings * 2 + FIXED_ITEMS
  if (total <= count) return Array.from({ length: total }, (_, i) => i + 1)
  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, total)
  const showLeft = left > 2
  const showRight = right < total - 1
  // 省略が片側だけのとき、端に並べる番号の数
  const edge = siblings * 2 + 3
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
  if (!showLeft) return [...range(1, edge), 'ellipsis', total]
  if (!showRight) return [1, 'ellipsis', ...range(total - edge + 1, total)]
  return [1, 'ellipsis', ...range(left, right), 'ellipsis', total]
}
