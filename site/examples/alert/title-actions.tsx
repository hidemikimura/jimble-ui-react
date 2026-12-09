// title: 見出しと操作
import { Alert, Button } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Alert
      variant="warning"
      title="契約の更新期限が近づいています"
      actions={
        <>
          <Button size="sm">手続きを始める</Button>
          <Button size="sm" variant="ghost">
            あとで
          </Button>
        </>
      }
    >
      期限は 2026-10-31 です。更新手続きをお願いします。
    </Alert>
  )
}
