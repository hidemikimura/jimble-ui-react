// title: サイズ（sm 32px / md 36px / lg 40px）
import { Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Input aria-label="小" size="sm" placeholder="小" />
      <Input aria-label="中" placeholder="中（既定）" />
      <Input aria-label="大" size="lg" placeholder="大" />
    </Stack>
  )
}
