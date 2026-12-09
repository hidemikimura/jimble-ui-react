// title: 確認ダイアログ（alert）— 破壊的な操作は「キャンセル」に data-autofocus
import { useState } from 'react'
import { Button, Dialog, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        削除する
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        alert
        size="sm"
        title="この注文を削除しますか？"
        footer={
          <>
            {/* React の autoFocus は属性を出さないので、data-autofocus で最初のフォーカス先を決める */}
            <Button data-autofocus data-dialog-close>
              キャンセル
            </Button>
            <Button
              variant="danger"
              data-dialog-close
              onClick={() => toast({ message: '注文を削除しました', variant: 'success' })}
            >
              削除する
            </Button>
          </>
        }
      >
        削除すると元に戻せません。
      </Dialog>
    </>
  )
}
