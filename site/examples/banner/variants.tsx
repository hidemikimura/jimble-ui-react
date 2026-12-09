// title: 3 つの種類
import { Banner, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Banner variant="info">今夜 22 時から 23 時まで、保守のため止まります。</Banner>
      <Banner variant="warning">
        契約の期限が 3 日後に切れます。<a href="#plan">プランを見る</a>
      </Banner>
      <Banner variant="danger" dismissible>
        一部の機能が使えません。復旧まで、しばらくお待ちください。
      </Banner>
    </Stack>
  )
}
