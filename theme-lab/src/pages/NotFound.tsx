import { Button, PageHeader } from '@hidemikimura/jimble-ui-react'
import { navigate } from '../router'

export function NotFound() {
  return (
    <PageHeader
      heading="ページが見つかりません"
      description="URL が間違っているか、ページが移動した可能性があります。"
      actions={
        <Button variant="primary" onClick={() => navigate('/')}>
          ダッシュボードへ
        </Button>
      }
    />
  )
}
