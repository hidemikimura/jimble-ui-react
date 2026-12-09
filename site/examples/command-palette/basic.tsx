// title: ページと操作を探す（グループ・読み・ショートカットの表示。hotkey="mod+k" で Ctrl+K / ⌘K）
import { useState } from 'react'
import { Button, Command, CommandPalette, Icon, toast } from '@hidemikimura/jimble-ui-react'
import {
  arrowDownTray,
  cog6Tooth,
  magnifyingGlass,
  plus,
  shoppingCart,
  users,
} from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button prefix={<Icon icon={magnifyingGlass} />} onClick={() => setOpen(true)}>
        コマンドを探す
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        hotkey="mod+k"
        onSelect={(_value, details) => toast('実行: ' + details.item.label)}
      >
        <Command value="orders" group="ページ" icon={<Icon icon={shoppingCart} />} keywords="ちゅうもん">
          注文の一覧
        </Command>
        <Command value="customers" group="ページ" icon={<Icon icon={users} />} keywords="こきゃく">
          顧客の一覧
        </Command>
        <Command value="settings" group="ページ" icon={<Icon icon={cog6Tooth} />} keywords="せってい">
          設定
        </Command>
        <Command
          value="new-order"
          group="操作"
          icon={<Icon icon={plus} />}
          shortcut="⌘N"
          keywords="ちゅうもん とうろく"
        >
          注文を登録
        </Command>
        <Command value="export" group="操作" icon={<Icon icon={arrowDownTray} />} keywords="しーえすぶい">
          CSV に書き出す
        </Command>
      </CommandPalette>
    </>
  )
}
