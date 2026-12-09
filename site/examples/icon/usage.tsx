// title: ボタン・文字と組み合わせる（label と装飾）
import { Button, Icon, Stack } from '@hidemikimura/jimble-ui-react'
import { bell, cog6Tooth, plus, trash } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <Stack gap={3}>
      <Stack direction="horizontal" gap={2} wrap>
        <Button variant="primary" prefix={<Icon icon={plus} size="sm" />}>
          追加
        </Button>
        <Button iconOnly aria-label="削除" prefix={<Icon icon={trash} />} />
        <Button iconOnly aria-label="設定" prefix={<Icon icon={cog6Tooth} />} />
      </Stack>
      <Stack direction="horizontal" gap={2} align="center">
        <Icon icon={bell} label="未読の通知" />
        <span>3 件</span>
      </Stack>
    </Stack>
  )
}
