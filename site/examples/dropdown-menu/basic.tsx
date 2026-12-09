// title: 基本
import { Button, DropdownMenu, Icon, MenuItem, MenuSeparator, toast } from '@hidemikimura/jimble-ui-react'
import { chevronDown } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <DropdownMenu
      trigger={<Button suffix={<Icon icon={chevronDown} />}>操作</Button>}
      onSelect={(value) => toast('選ばれた項目: ' + value)}
    >
      <MenuItem value="edit">編集</MenuItem>
      <MenuItem value="copy">複製</MenuItem>
      <MenuItem value="archive" disabled>
        アーカイブ（無効）
      </MenuItem>
      <MenuSeparator />
      <MenuItem value="delete" variant="danger">
        削除
      </MenuItem>
    </DropdownMenu>
  )
}
