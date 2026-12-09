// title: 選択中の行・読み込み中
import { Stack, Table, type TableColumn } from '@hidemikimura/jimble-ui-react'

interface Member {
  id: string
  name: string
  role: string
}

const COLUMNS: TableColumn<Member>[] = [
  { key: 'name', label: '氏名' },
  { key: 'role', label: '権限' },
]

const MEMBERS: Member[] = [
  { id: 'm1', name: '山田 太郎', role: '管理者' },
  { id: 'm2', name: '佐藤 花子（選択中）', role: '編集者' },
]

const PLACEHOLDER: Member[] = [{ id: 'loading', name: '読み込み中…', role: '—' }]

export default function Example() {
  return (
    <Stack gap={4}>
      {/* 選択中の行は、selectable と選ばれている行のキーで示す */}
      <Table label="選択中の行" columns={COLUMNS} rows={MEMBERS} selectable defaultSelectedKeys={['m2']} />
      <Table label="読み込み中" columns={COLUMNS} rows={PLACEHOLDER} loading />
    </Stack>
  )
}
