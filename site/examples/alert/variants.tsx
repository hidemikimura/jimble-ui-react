// title: 種別
import { Alert, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={3}>
      <Alert>新しいバージョンが利用できます。</Alert>
      <Alert variant="success">保存しました。</Alert>
      <Alert variant="warning">この操作は元に戻せません。</Alert>
      <Alert variant="danger">保存できませんでした。入力内容を確認してください。</Alert>
    </Stack>
  )
}
