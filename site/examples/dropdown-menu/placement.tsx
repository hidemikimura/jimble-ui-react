// title: 開く位置（placement）— 画面に収まらないときは反転します
import { Button, DropdownMenu, Icon, MenuItem, Stack, type MenuPlacement } from '@hidemikimura/jimble-ui-react'
import { chevronDown } from '@hidemikimura/jimble-ui-react/icons'

const PLACEMENTS: MenuPlacement[] = ['bottom-start', 'bottom-end', 'top-start']

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      {PLACEMENTS.map((placement) => (
        <DropdownMenu
          key={placement}
          placement={placement}
          trigger={<Button suffix={<Icon icon={chevronDown} />}>{placement}</Button>}
        >
          <MenuItem>項目 1</MenuItem>
          <MenuItem>項目 2</MenuItem>
        </DropdownMenu>
      ))}
    </Stack>
  )
}
