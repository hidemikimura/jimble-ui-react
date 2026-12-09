// title: サーバーで探す（load。入力が止まってから呼び、古い検索は中止する）
import { useState } from 'react'
import { Button, CommandPalette, Icon, toast, type CommandLoader } from '@hidemikimura/jimble-ui-react'
import { user } from '@hidemikimura/jimble-ui-react/icons'

const CUSTOMERS = ['山田 太郎', '佐藤 花子', '鈴木 一郎', '高橋 次郎', '田中 三郎']

// サーバーへの問い合わせの代わり。fetch には signal を渡す
const loadCustomers: CommandLoader = async (query, signal) => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  if (signal.aborted) return []
  return CUSTOMERS.filter((name) => name.includes(query)).map((name, i) => ({
    value: String(i + 1),
    label: name,
    group: query ? '検索の結果' : '最近見た顧客',
    icon: <Icon icon={user} />,
  }))
}

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>顧客を探す</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        label="顧客を探す"
        placeholder="名前で探す"
        load={loadCustomers}
        onSelect={(_value, details) => toast('選択: ' + details.item.label)}
      />
    </>
  )
}
