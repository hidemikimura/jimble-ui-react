// title: 固定ヘッダーと最大の高さ（縦にスクロールしても見出しが残る）
import type { CSSProperties } from 'react'
import { Table, type TableColumn } from '@hidemikimura/jimble-ui-react'

interface Order {
  id: string
  customer: string
  amount: number
}

const KANA = ['あ', 'ぃ', 'い', 'ぅ', 'う']
const UNIT_PRICE = 1234
const ROW_COUNT = 14

const ORDERS: Order[] = Array.from({ length: ROW_COUNT }, (_, i) => ({
  id: `#${1000 + i}`,
  customer: `顧客 ${KANA[i % KANA.length]}`,
  amount: UNIT_PRICE * (i + 1),
}))

const COLUMNS: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true },
  { key: 'customer', label: '顧客' },
  { key: 'amount', label: '金額', align: 'end', render: (row) => `¥${row.amount.toLocaleString('ja-JP')}` },
]

const maxHeight = { '--jimble-table-max-height': '14rem' } as CSSProperties

export default function Example() {
  return (
    <Table label="注文（スクロール）" columns={COLUMNS} rows={ORDERS} stickyHeader striped style={maxHeight} />
  )
}
