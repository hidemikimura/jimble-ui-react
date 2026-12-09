import { Button } from '../../src'
import { Alert } from '../../src'

export const title = 'Alert'

export default function AlertDemo() {
  return (
    <div className="pg-stack">
      <Alert>新しいバージョンが利用できます。</Alert>
      <Alert variant="success">保存しました。</Alert>
      <Alert variant="warning">この操作は元に戻せません。</Alert>
      <Alert variant="danger">保存できませんでした。入力内容を確認してください。</Alert>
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
      <Alert variant="info" dismissible>
        お知らせ: メンテナンスは 23:00 から 1 時間の予定です。
      </Alert>
    </div>
  )
}
