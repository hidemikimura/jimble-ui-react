// title: 両端にそろえる・中央にそろえる・折り返す
import { Badge, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={6}>
      <Stack direction="horizontal" justify="between" align="center">
        <strong>注文 #1024</strong>
        <Badge variant="info">新規</Badge>
      </Stack>
      <Stack direction="horizontal" gap={2} wrap>
        <Badge>東京</Badge>
        <Badge>大阪</Badge>
        <Badge>名古屋</Badge>
        <Badge>福岡</Badge>
        <Badge>札幌</Badge>
        <Badge>仙台</Badge>
      </Stack>
    </Stack>
  )
}
