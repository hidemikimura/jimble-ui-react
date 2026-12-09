// title: サイズと prefix
import { Badge, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} align="center" wrap>
      <Badge size="sm" variant="success">
        小
      </Badge>
      <Badge variant="success">中（既定）</Badge>
      <Badge variant="danger" prefix={<span aria-hidden="true">●</span>}>
        停止中
      </Badge>
    </Stack>
  )
}
