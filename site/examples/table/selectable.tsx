// title: 行の選択（selectable）
import { useState } from 'react'
import { Button, Stack, Table, toast, type TableColumn } from '@hidemikimura/jimble-ui-react'

interface User {
  id: string
  name: string
  role: string
  lastLogin: string
}

const USERS: User[] = [
  { id: 'u1', name: '山田 太郎', role: '管理者', lastLogin: '2026/10/30' },
  { id: 'u2', name: '佐藤 花子', role: '編集者', lastLogin: '2026/10/28' },
  { id: 'u3', name: '鈴木 一郎', role: '閲覧者', lastLogin: '2026/09/12' },
  { id: 'u4', name: '高橋 美咲', role: '編集者', lastLogin: '2026/10/01' },
]

const COLUMNS: TableColumn<User>[] = [
  { key: 'name', label: '氏名', header: true },
  { key: 'role', label: '権限' },
  { key: 'lastLogin', label: '最終ログイン' },
]

export default function Example() {
  // 行も選択も、アプリが持つ
  const [users, setUsers] = useState(USERS)
  const [selected, setSelected] = useState<string[]>([])

  const removeSelected = () => {
    setUsers((list) => list.filter((u) => !selected.includes(u.id)))
    setSelected([])
    toast('選んだ行を削除しました')
  }

  return (
    <Stack gap={3}>
      <Stack direction="horizontal" gap={2} align="center">
        <span aria-live="polite">{selected.length} 件を選択中</span>
        <Button size="sm" variant="danger" disabled={selected.length === 0} onClick={removeSelected}>
          選んだ行を削除
        </Button>
      </Stack>
      <Table
        label="ユーザー"
        columns={COLUMNS}
        rows={users}
        selectable
        selectedKeys={selected}
        onSelectionChange={setSelected}
      />
    </Stack>
  )
}
