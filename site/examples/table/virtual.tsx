// title: データから描く（1 万行・仮想スクロール）
import { useMemo, useState, type CSSProperties } from 'react'
import { Stack, Table, type TableColumn, type TableSort } from '@hidemikimura/jimble-ui-react'

interface Order {
  id: string
  name: string
  amount: number
}

const NAMES = ['山田', '佐藤', '鈴木', '高橋', '田中', '伊藤', '渡辺', '中村']
const ROW_COUNT = 10000
const ALL: Order[] = Array.from({ length: ROW_COUNT }, (_, i) => ({
  id: `#${10001 + i}`,
  name: `${NAMES[i % NAMES.length]} ${(i % 97) + 1}`,
  amount: ((i * 7919) % 90000) + 1000,
}))

const COLUMNS: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true, width: '8rem', sortable: true },
  { key: 'name', label: '顧客', sortable: true },
  {
    key: 'amount',
    label: '金額',
    align: 'end',
    width: '8rem',
    sortable: true,
    render: (row) => `¥${row.amount.toLocaleString('ja-JP')}`,
  },
]

const height = { '--jimble-table-max-height': '24rem' } as CSSProperties

export default function Example() {
  const [sort, setSort] = useState<TableSort | null>(null)
  const [count, setCount] = useState(0)
  // 並べ替えはアプリが行う（rows に、並べ替えた配列を渡す）
  const rows = useMemo(() => {
    if (!sort) return ALL
    const key = sort.key as keyof Order
    const sign = sort.direction === 'ascending' ? 1 : -1
    return [...ALL].sort((a, b) => (a[key] > b[key] ? sign : a[key] < b[key] ? -sign : 0))
  }, [sort])

  return (
    <Stack gap={3}>
      <span aria-live="polite">{count.toLocaleString('ja-JP')} 件を選択中</span>
      <Table
        label="注文（1 万件）"
        columns={COLUMNS}
        rows={rows}
        virtual
        selectable
        sort={sort}
        onSortChange={setSort}
        onSelectionChange={(keys) => setCount(keys.length)}
        style={height}
      />
    </Stack>
  )
}
