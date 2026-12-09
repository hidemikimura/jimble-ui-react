// title: リンクの項目（href）と、アイコン付きの項目
import { Button, DropdownMenu, Icon, MenuItem, MenuSeparator } from '@hidemikimura/jimble-ui-react'
import { arrowTopRightOnSquare, chevronDown, cog6Tooth } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <DropdownMenu
      label="アカウント"
      trigger={
        <Button variant="ghost" suffix={<Icon icon={chevronDown} />}>
          アカウント
        </Button>
      }
    >
      <MenuItem
        href="https://github.com/hidemikimura/jimble-ui-react"
        target="_blank"
        prefix={<Icon icon={arrowTopRightOnSquare} />}
      >
        GitHub を開く
      </MenuItem>
      <MenuItem href="#" value="settings" prefix={<Icon icon={cog6Tooth} />}>
        設定
      </MenuItem>
      <MenuSeparator />
      <MenuItem value="logout">ログアウト</MenuItem>
    </DropdownMenu>
  )
}
