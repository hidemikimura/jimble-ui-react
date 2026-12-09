// title: 基本（件数の表示つき）
import { Pagination, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={4}>
      <Pagination defaultPage={1} total={243} pageSize={20} />
      <Pagination defaultPage={7} total={243} pageSize={20} size="sm" label="ページネーション（小）" />
    </Stack>
  )
}
