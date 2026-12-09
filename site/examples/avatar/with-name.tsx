// title: 名前と並べる（アバターは飾りにする）
import { Avatar, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} align="center">
      <Avatar name="佐藤 花子" size="sm" decorative />
      <span>佐藤 花子</span>
    </Stack>
  )
}
