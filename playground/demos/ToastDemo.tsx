import { useState } from 'react'
import { Button } from '../../src'
import { Dialog } from '../../src'
import { toast, Toaster } from '../../src'

export const title = 'Toast'

// <Toaster /> はアプリに 1 つだけ置く（遊び場では、ここで置いたものを全デモが使う）
export default function ToastDemo() {
  const [dialog, setDialog] = useState(false)
  return (
    <>
      <Toaster />
      {/* 種別 */}
      <div className="pg-row">
        <Button onClick={() => toast('お知らせです')}>info</Button>
        <Button onClick={() => toast.success('保存しました')}>success</Button>
        <Button onClick={() => toast.warning('ディスク容量が残りわずかです')}>warning</Button>
        <Button onClick={() => toast.danger('保存できませんでした')}>danger</Button>
      </div>
      {/* 見出し・操作・表示時間 */}
      <div className="pg-row">
        <Button
          onClick={() =>
            toast({
              title: '削除しました',
              message: '注文 #1024',
              variant: 'success',
              action: { label: '元に戻す', onClick: () => toast('元に戻しました') },
            })
          }
        >
          元に戻せる通知
        </Button>
        <Button onClick={() => toast({ message: '2 秒で消えます', duration: 2000 })}>2 秒で消える</Button>
        <Button onClick={() => toast({ message: '自分で閉じるまで残ります', duration: 0 })}>消えない通知</Button>
      </div>
      {/* ダイアログの中でも操作・読み上げできる */}
      <div className="pg-row">
        <Button onClick={() => setDialog(true)}>ダイアログを開く</Button>
      </div>
      <Dialog
        open={dialog}
        onOpenChange={setDialog}
        title="通知のテスト"
        size="sm"
        footer={<Button data-dialog-close>閉じる</Button>}
      >
        <Button onClick={() => toast.success('ダイアログの中から出した通知')}>通知を出す</Button>
      </Dialog>
    </>
  )
}
