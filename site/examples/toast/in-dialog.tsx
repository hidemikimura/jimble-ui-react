// title: ダイアログの中でも操作・読み上げできる
import { useState } from 'react'
import { Button, Dialog, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>ダイアログを開く</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="通知のテスト"
        size="sm"
        footer={<Button data-dialog-close>閉じる</Button>}
      >
        <Button onClick={() => toast.success('ダイアログの中から出した通知')}>通知を出す</Button>
      </Dialog>
    </>
  )
}
