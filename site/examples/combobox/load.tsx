// title: 入力から候補を取得する（load）
import { Combobox, Field, type ComboboxItem } from '@hidemikimura/jimble-ui-react'

const USERS = [
  { value: '1', label: '佐藤 花子', yomi: 'さとう はなこ' },
  { value: '2', label: '鈴木 一郎', yomi: 'すずき いちろう' },
  { value: '3', label: '高橋 健', yomi: 'たかはし けん' },
  { value: '4', label: '田中 美咲', yomi: 'たなか みさき' },
  { value: '5', label: '佐々木 拓也', yomi: 'ささき たくや' },
]

// 実際のアプリでは、ここでサーバーに問い合わせる。signal を渡すと、古い検索は中止される。
//   const res = await fetch(`/api/users?q=${encodeURIComponent(query)}`, { signal })
//   return (await res.json()).map((u) => ({ value: String(u.id), label: u.name }))
// 関数はコンポーネントの外に置く（描画のたびに作り直さない）
async function loadUsers(query: string, signal: AbortSignal): Promise<ComboboxItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 400)) // 通信の待ち時間の代わり
  if (signal.aborted) return []
  const q = query.trim()
  return USERS.filter((u) => u.label.includes(q) || u.yomi.includes(q)).map(({ value, label }) => ({ value, label }))
}

export default function Example() {
  return (
    <Field label="担当者" hint="名前や読みの一部を入力してください（例: さ）">
      <Combobox name="owner" placeholder="名前を検索" clearable load={loadUsers} />
    </Field>
  )
}
