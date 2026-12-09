// title: ページを state で持つ（page と onPageChange）
import { useState } from 'react'
import { Pagination, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [page, setPage] = useState(1)
  return (
    <Stack gap={2}>
      <p style={{ margin: 0 }}>{page} ページ目を表示しています。</p>
      <Pagination page={page} onPageChange={setPage} total={243} pageSize={20} label="ページネーション（制御）" />
    </Stack>
  )
}
