// title: サイズ（sm 32px / md 36px / lg 40px）
import { Button, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} align="center" wrap>
      <Button size="sm" variant="primary">
        小
      </Button>
      <Button variant="primary">中（既定）</Button>
      <Button size="lg" variant="primary">
        大
      </Button>
    </Stack>
  )
}
