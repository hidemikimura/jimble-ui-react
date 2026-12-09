// title: 閉じられる通知（dismissible）
import { Alert } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Alert variant="info" dismissible>
      お知らせ: メンテナンスは 23:00 から 1 時間の予定です。
    </Alert>
  )
}
