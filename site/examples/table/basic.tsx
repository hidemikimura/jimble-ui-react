// title: 基本（見出しをクリックして並べ替え）
import { useMemo, useState } from 'react'
import { Badge, Table, type BadgeVariant, type TableColumn, type TableSort } from '@hidemikimura/jimble-ui-react'

interface Order {
  id: string
  customer: string
  status: { label: string; variant: BadgeVariant }
  amount: number
}

const ORDERS: Order[] = [
  { id: '#1024', customer: '山田 太郎', status: { label: '発送済み', variant: 'success' }, amount: 12800 },
  { id: '#1023', customer: '佐藤 花子', status: { label: '保留', variant: 'warning' }, amount: 3400 },
  { id: '#1022', customer: '鈴木 一郎', status: { label: 'キャンセル', variant: 'danger' }, amount: 58000 },
]

const COLUMNS: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true, sortable: true },
  { key: 'customer', label: '顧客' },
  { key: 'status', label: '状態', render: (row) => <Badge variant={row.status.variant}>{row.status.label}</Badge> },
  { key: 'amount', label: '金額', align: 'end', sortable: true, render: (row) => `¥${row.amount.toLocaleString('ja-JP')}` },
]

export default function Example() {
  const [sort, setSort] = useState<TableSort | null>(null)
  // 並べ替え自体はアプリの仕事。onSortChange を受けて、並べ替えた配列を rows に渡す
  const rows = useMemo(() => {
    if (!sort) return ORDERS
    const sign = sort.direction === 'ascending' ? 1 : -1
    const key = sort.key as 'id' | 'amount'
    return [...ORDERS].sort((a, b) => sign * String(a[key]).localeCompare(String(b[key]), 'ja', { numeric: true }))
  }, [sort])

  return <Table label="注文一覧" columns={COLUMNS} rows={rows} sort={sort} onSortChange={setSort} />
}
