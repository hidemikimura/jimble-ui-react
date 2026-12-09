// title: 空の状態（empty に EmptyState を置く）
import { Button, EmptyState, Table, type TableColumn } from '@hidemikimura/jimble-ui-react'

interface Reservation {
  id: string
  customer: string
  date: string
}

const COLUMNS: TableColumn<Reservation>[] = [
  { key: 'id', label: '番号' },
  { key: 'customer', label: '顧客' },
  { key: 'date', label: '日時' },
]

const NO_ROWS: Reservation[] = []

export default function Example() {
  return (
    <Table
      label="予約"
      columns={COLUMNS}
      rows={NO_ROWS}
      empty={
        <EmptyState
          heading="該当する予約はありません"
          level={3}
          description="絞り込みの条件を外すと、すべての予約が表示されます。"
          actions={<Button size="sm">絞り込みを解除</Button>}
        />
      }
    />
  )
}
