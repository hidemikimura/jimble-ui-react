// title: セルの結合の代わり（2 段の見出し・合計の行）
import { Stack, Table, type TableColumn } from '@hidemikimura/jimble-ui-react'

// Table は colspan に対応していない。2 段の見出しは label に ReactNode を渡して 1 つの見出しにまとめ、
// 結合したいセルは、それぞれの列に同じ内容を出す
interface Sales {
  store: string
  q1?: number
  q2?: number
  q3?: number
  q4?: number
}

const SALES: Sales[] = [
  { store: '渋谷', q1: 120, q2: 140, q3: 135, q4: 160 },
  { store: '新宿', q1: 90, q2: 110 },
]
const QUARTERS = ['q1', 'q2', 'q3', 'q4'] as const

const total = (key: (typeof QUARTERS)[number]) => SALES.reduce((sum, row) => sum + (row[key] ?? 0), 0)
const ROWS: Sales[] = [...SALES, { store: '合計', q1: total('q1'), q2: total('q2'), q3: total('q3'), q4: total('q4') }]

const head = (half: string, quarter: string) => (
  <Stack gap={0}>
    <small>{half}</small>
    <span>{quarter}</span>
  </Stack>
)

const COLUMNS: TableColumn<Sales>[] = [
  { key: 'store', label: head('期間', '店舗'), header: true },
  ...QUARTERS.map((key, i) => ({
    key,
    label: head(i < 2 ? '上期' : '下期', `${i + 1}Q`),
    align: 'end' as const,
    render: (row: Sales) => row[key] ?? '改装のため休業',
  })),
]

export default function Example() {
  return <Table label="店舗別の売上（万円）" columns={COLUMNS} rows={ROWS} rowKey="store" />
}
