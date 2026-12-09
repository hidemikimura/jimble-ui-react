import { useState } from 'react'
import { Button, Icon, toast } from '../../src'
import { arrowDownTray, cog6Tooth, magnifyingGlass, plus, shoppingCart, user, users } from '../../src/icons'
import { Command, CommandPalette, formatHotkey, type CommandItem } from '../../src'

export const title = 'CommandPalette'

const CUSTOMERS = ['山田 太郎', '佐藤 花子', '鈴木 一郎', '高橋 次郎', '田中 三郎']

/** サーバーへの問い合わせの代わり。fetch には signal を渡す */
async function searchCustomers(query: string, signal: AbortSignal): Promise<CommandItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  if (signal.aborted) return []
  return CUSTOMERS.filter((name) => name.includes(query)).map((name, i) => ({
    value: String(i + 1),
    label: name,
    group: query ? '検索の結果' : '最近見た顧客',
    icon: <Icon icon={user} size="sm" />,
  }))
}

// 通知は ToastDemo が置いた <Toaster /> に出る（遊び場は全デモを 1 ページに描画する）
export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false)
  const [loadOpen, setLoadOpen] = useState(false)
  // 遊び場の中で 1 つだけ、mod+k（macOS は ⌘K、ほかは Ctrl+K）で開閉する
  const hotkey = 'mod+k'

  return (
    <>
      <div className="pg-row">
        <Button prefix={<Icon icon={magnifyingGlass} size="sm" />} onClick={() => setOpen(true)}>
          コマンドを探す（{formatHotkey(hotkey)}）
        </Button>
        <Button onClick={() => setLoadOpen(true)}>顧客を探す</Button>
      </div>

      {/* ページと操作を探す（グループ・読み・ショートカットの表示） */}
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        hotkey={hotkey}
        onSelect={(_, { item }) => toast(`実行: ${item.label}`)}
      >
        <Command value="orders" group="ページ" icon={<Icon icon={shoppingCart} size="sm" />} keywords="ちゅうもん">
          注文の一覧
        </Command>
        <Command value="customers" group="ページ" icon={<Icon icon={users} size="sm" />} keywords="こきゃく">
          顧客の一覧
        </Command>
        <Command value="settings" group="ページ" icon={<Icon icon={cog6Tooth} size="sm" />} keywords="せってい">
          設定
        </Command>
        <Command value="new-order" group="操作" icon={<Icon icon={plus} size="sm" />} shortcut="⌘N" keywords="ちゅうもん とうろく">
          注文を登録
        </Command>
        <Command value="export" group="操作" icon={<Icon icon={arrowDownTray} size="sm" />} keywords="しーえすぶい">
          CSV に書き出す
        </Command>
      </CommandPalette>

      {/* サーバーで探す（load。入力が止まってから呼び、古い検索は中止する） */}
      <CommandPalette
        open={loadOpen}
        onOpenChange={setLoadOpen}
        label="顧客を探す"
        placeholder="名前で探す"
        load={searchCustomers}
        onSelect={(_, { item }) => toast(`選択: ${item.label}`)}
      />
    </>
  )
}
