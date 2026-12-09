// title: 基本（マウスを重ねる・フォーカスする）
import { Button, Icon, Stack, Tooltip } from '@hidemikimura/jimble-ui-react'
import { trash } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={3} align="center" wrap>
      <Tooltip text="変更内容を保存します">
        <Button variant="primary">保存</Button>
      </Tooltip>
      <Tooltip text="削除">
        <Button iconOnly aria-label="削除" prefix={<Icon icon={trash} />} />
      </Tooltip>
      <Tooltip text="ヘルプを開く">
        <a href="#tooltip-help">ヘルプ</a>
      </Tooltip>
    </Stack>
  )
}
